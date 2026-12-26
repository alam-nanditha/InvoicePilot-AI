/**
 * Safe, one-time, idempotent migration script for InvoicePilot-AI.
 *
 * Assigns existing unowned invoices (where `user` is missing or null)
 * to a single designated User account.
 *
 * DRY-RUN BY DEFAULT.
 * No documents or indexes are modified unless --apply is passed.
 *
 * Usage (from the backend folder):
 *
 * node scripts/migrateInvoicesToUser.js --email="you@example.com"
 *
 * node scripts/migrateInvoicesToUser.js --email="you@example.com" --apply
 *
 * node scripts/migrateInvoicesToUser.js --email="you@example.com" --apply --drop-legacy-index
 */

const path = require("path");
require("dotenv").config({
  path: path.resolve(__dirname, "..", ".env"),
});

const mongoose = require("mongoose");
const User = require("../src/models/User");
const Invoice = require("../src/models/Invoice");

const UNOWNED_FILTER = {
  $or: [
    { user: { $exists: false } },
    { user: null },
  ],
};

function parseArgs(argv) {
  let email = process.env.TARGET_USER_EMAIL || "";
  let apply = false;
  let dropLegacyIndex = false;

  for (const arg of argv) {
    if (arg.startsWith("--email=")) {
      email = arg.slice("--email=".length);
    } else if (arg === "--apply") {
      apply = true;
    } else if (arg === "--dry-run") {
      apply = false;
    } else if (arg === "--drop-legacy-index") {
      dropLegacyIndex = true;
    }
  }

  return {
    email: email.trim().toLowerCase(),
    apply,
    dropLegacyIndex,
  };
}

function isLegacyGlobalInvoiceNumberIndex(index) {
  const keys = Object.keys(index.key || {});

  return (
    keys.length === 1 &&
    keys[0] === "invoiceNumber" &&
    Boolean(index.unique)
  );
}

function hasNewCompoundIndex(indexes) {
  return indexes.some((index) => {
    const keys = Object.keys(index.key || {});

    return (
      keys.length === 2 &&
      index.key.user === 1 &&
      index.key.invoiceNumber === 1 &&
      Boolean(index.unique)
    );
  });
}

async function runMigration() {
  const {
    email,
    apply,
    dropLegacyIndex,
  } = parseArgs(process.argv.slice(2));

  if (!process.env.MONGODB_URI) {
    console.error(
      "ERROR: MONGODB_URI is not set in backend/.env."
    );
    process.exitCode = 1;
    return;
  }

  if (!email) {
    console.error(
      'ERROR: Target account email is required. Pass --email="you@example.com".'
    );
    process.exitCode = 1;
    return;
  }

  console.log("========================================");
  console.log("InvoicePilot-AI Invoice Ownership Migration");
  console.log(
    `Mode: ${ apply ? "APPLY (writes enabled)" : "DRY-RUN (read-only preview)" } `
  );
  console.log(`Target account email: ${ email } `);
  console.log("========================================\n");

  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("Connected to MongoDB.\n");

    // 1. Verify target account.

    const targetUser = await User.findOne({ email })
      .select("_id name email");

    if (!targetUser) {
      console.error(
        `ERROR: No user account found for email "${email}".Register your account first.`
      );

      process.exitCode = 1;
      return;
    }

    console.log(
      `Verified target user: ${ targetUser.name } (${ targetUser.email })[id = ${ targetUser._id }]\n`
    );

    // 2. Inspect existing indexes.

    let existingIndexes = [];

    try {
      existingIndexes = await Invoice.collection.indexes();
    } catch (indexErr) {
      if (
        indexErr.codeName === "NamespaceNotFound" ||
        indexErr.code === 26
      ) {
        console.log(
          "Invoices collection does not exist yet."
        );
        return;
      }

      throw indexErr;
    }

    console.log("Existing indexes on invoices:");

    for (const index of existingIndexes) {
      console.log(
        `  - ${ index.name }: key = ${ JSON.stringify(index.key) }${ index.unique ? " [UNIQUE]" : "" } `
      );
    }

    const legacyIndexes = existingIndexes.filter(
      isLegacyGlobalInvoiceNumberIndex
    );

    const compoundExists = hasNewCompoundIndex(
      existingIndexes
    );

    console.log("");

    if (legacyIndexes.length > 0) {
      console.log(
        "WARNING: Legacy globally unique invoiceNumber index found:"
      );

      legacyIndexes.forEach((index) => {
        console.log(`  - ${ index.name } `);
      });

      console.log(
        "This index prevents different users from sharing invoice numbers."
      );
    } else {
      console.log(
        "No legacy globally unique invoiceNumber index detected."
      );
    }

    console.log(
      compoundExists
        ? "Compound unique index already exists."
        : "Compound unique index does not exist yet."
    );

    console.log("");

    // 3. Inspect invoice ownership.

    const totalInvoices = await Invoice.countDocuments({});

    const unownedInvoices = await Invoice.find(
      UNOWNED_FILTER
    )
      .select(
        "_id invoiceNumber clientName amount dueDate status user"
      )
      .lean();

    const targetOwnedCount = await Invoice.countDocuments({
      user: targetUser._id,
    });

    const otherOwnedCount = await Invoice.countDocuments({
      user: {
        $exists: true,
        $ne: null,
        $nin: [targetUser._id],
      },
    });

    console.log("Invoice ownership summary:");

    console.log(
      `  - Total invoices: ${ totalInvoices } `
    );

    console.log(
      `  - Unowned invoices: ${ unownedInvoices.length } `
    );

    console.log(
      `  - Already owned by target user: ${ targetOwnedCount } `
    );

    console.log(
      `  - Owned by other users: ${ otherOwnedCount } `
    );

    console.log("");

    // 4. Display eligible invoices and check duplicates.

    const seenNumbers = new Set();
    const internalDuplicates = new Set();

    if (unownedInvoices.length > 0) {
      console.log(
        "Unowned invoices eligible for assignment:"
      );

      for (const invoice of unownedInvoices) {
        console.log(
          `  - ${ invoice.invoiceNumber } | ${ invoice.clientName } | ${ invoice.amount } | ${ invoice.status } | _id=${ invoice._id } `
        );

        if (seenNumbers.has(invoice.invoiceNumber)) {
          internalDuplicates.add(invoice.invoiceNumber);
        }

        seenNumbers.add(invoice.invoiceNumber);
      }

      console.log("");
    } else {
      console.log(
        "No unowned invoices found. Migration may already be complete.\n"
      );
    }

    if (internalDuplicates.size > 0) {
      throw new Error(
        `Duplicate invoice numbers among unowned invoices: ${
  [
    ...internalDuplicates,
  ].join(", ")
} `
      );
    }

    // 5. Check collisions with target user's invoices.

    if (seenNumbers.size > 0) {
      const colliding = await Invoice.find({
        user: targetUser._id,
        invoiceNumber: {
          $in: [...seenNumbers],
        },
      })
        .select("invoiceNumber")
        .lean();

      if (colliding.length > 0) {
        throw new Error(
          `Invoice number collisions with target account: ${
  colliding
    .map((invoice) => invoice.invoiceNumber)
    .join(", ")
} `
        );
      }
    }

    // 6. Stop here in dry-run mode.

    if (!apply) {
      console.log(
        "DRY-RUN complete. No documents or indexes were modified."
      );

      return;
    }

    // 7. Create new schema indexes FIRST.

    console.log(
      "\nCreating new schema indexes..."
    );

    await Invoice.createIndexes();

    let updatedIndexes =
      await Invoice.collection.indexes();

    // 8. Verify compound unique index before proceeding.

    if (!hasNewCompoundIndex(updatedIndexes)) {
      throw new Error(
        "Compound unique index verification failed. No invoice ownership updates or legacy index drops were performed."
      );
    }

    console.log(
      "Verified compound unique index { user: 1, invoiceNumber: 1 }."
    );

    // 9. Assign only unowned invoices.

    if (unownedInvoices.length > 0) {
      const updateResult =
        await Invoice.collection.updateMany(
          UNOWNED_FILTER,
          {
            $set: {
              user: targetUser._id,
            },
          }
        );

      console.log(
        `Updated ${ updateResult.modifiedCount } unowned invoice(s) for ${ targetUser.email }.`
      );

      if (
        updateResult.modifiedCount !== unownedInvoices.length
      ) {
        throw new Error(
          "Updated invoice count differs from the preview count. Stop and inspect the database."
        );
      }
    }

    // 10. Drop legacy index only after successful ownership update.

    if (
      dropLegacyIndex &&
      legacyIndexes.length > 0
    ) {
      console.log(
        "\nDropping legacy global invoiceNumber index..."
      );

      for (const legacyIndex of legacyIndexes) {
        await Invoice.collection.dropIndex(
          legacyIndex.name
        );

        console.log(
          `Dropped legacy index: ${ legacyIndex.name } `
        );
      }

      updatedIndexes =
        await Invoice.collection.indexes();
    }

    // 11. Print final indexes.

    console.log("\nUpdated indexes on invoices:");

    for (const index of updatedIndexes) {
      console.log(
        `  - ${ index.name }: key = ${ JSON.stringify(index.key) }${ index.unique ? " [UNIQUE]" : "" } `
      );
    }

    // 12. Final verification.

    const remainingUnowned =
      await Invoice.countDocuments(
        UNOWNED_FILTER
      );

    const finalTargetOwned =
      await Invoice.countDocuments({
        user: targetUser._id,
      });

    console.log("\nPost-migration verification:");

    console.log(
      `  - Remaining unowned invoices: ${ remainingUnowned } `
    );

    console.log(
      `  - Total invoices owned by ${ targetUser.email }: ${ finalTargetOwned } `
    );

    if (remainingUnowned !== 0) {
      throw new Error(
        "Some unowned invoices remain. Manual inspection is required."
      );
    }

    console.log(
      "\nMigration completed successfully."
    );

  } catch (error) {
    console.error(
      "\nMigration failed:",
      error.message
    );

    process.exitCode = 1;

  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();

      console.log(
        "Disconnected from MongoDB."
      );
    }
  }
}

runMigration();
