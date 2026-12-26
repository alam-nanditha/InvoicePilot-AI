"""Unit and API tests for InvoicePilot-AI analytics service."""

from datetime import date

from fastapi.testclient import TestClient

from app.analyzer import analyze_invoices, format_inr, parse_due_date
from app.main import app

client = TestClient(app)


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {
        "status": "ok",
        "service": "invoicepilot-ai-service",
    }


def test_format_inr():
    assert format_inr(0) == "₹0"
    assert format_inr(950) == "₹950"
    assert format_inr(24500) == "₹24,500"
    assert format_inr(124500.5) == "₹1,24,500.50"
    assert format_inr(12345678) == "₹1,23,45,678"


def test_parse_due_date_accepts_date_and_iso_timestamp():
    assert parse_due_date("2026-12-20") == date(2026, 12, 20)
    assert parse_due_date("2026-12-20T00:00:00.000Z") == date(2026, 12, 20)


def test_analyze_empty_dataset():
    result = analyze_invoices([], as_of=date(2026, 12, 26))
    assert result["totalInvoiceCount"] == 0
    assert result["totalInvoicedAmount"] == 0.0
    assert result["totalPaidAmount"] == 0.0
    assert result["totalPendingAmount"] == 0.0
    assert result["overdueInvoiceCount"] == 0
    assert result["overdueAmount"] == 0.0
    assert result["collectionRate"] == 0.0
    assert result["topClient"] is None
    assert len(result["observations"]) == 1
    assert result["observations"][0]["title"] == "No invoices to analyze yet"
    assert result["followUpRecommendations"] == []


def test_analyze_mixed_invoices_and_overdue_detection():
    sample = [
        {
            "invoiceNumber": "INV-2026-001",
            "clientName": "Acme Technologies",
            "amount": 25000,
            "dueDate": "2026-12-10T00:00:00.000Z",
            "status": "Paid",
        },
        {
            "invoiceNumber": "INV-2026-002",
            "clientName": "Nova Enterprises",
            "amount": 15000,
            "dueDate": "2026-12-16",
            "status": "Overdue",
        },
        {
            "invoiceNumber": "INV-2026-003",
            "clientName": "Bright Solutions",
            "amount": 10000,
            "dueDate": "2026-12-20",
            "status": "Pending",  # Past due relative to 2026-12-26
        },
        {
            "invoiceNumber": "INV-2026-004",
            "clientName": "Pixel Studios",
            "amount": 20000,
            "dueDate": "2026-12-30",
            "status": "Pending",  # Due in 4 days
        },
        {
            "invoiceNumber": "INV-2026-005",
            "clientName": "Cloud Labs",
            "amount": 30000,
            "dueDate": "2027-01-15",
            "status": "Pending",  # Due in 20 days
        },
    ]

    result = analyze_invoices(sample, as_of=date(2026, 12, 26))

    assert result["totalInvoiceCount"] == 5
    assert result["totalInvoicedAmount"] == 100000.0
    assert result["totalPaidAmount"] == 25000.0
    assert result["totalPendingAmount"] == 60000.0
    assert result["overdueInvoiceCount"] == 2
    assert result["overdueAmount"] == 25000.0
    assert result["overdueBreakdown"] == {
        "explicitlyMarkedCount": 1,
        "pastDuePendingCount": 1,
    }
    assert result["collectionRate"] == 25.0
    assert result["statusDistribution"] == {
        "Paid": {"count": 1, "amount": 25000.0},
        "Pending": {"count": 3, "amount": 60000.0},
        "Overdue": {"count": 1, "amount": 15000.0},
    }
    assert result["upcomingCashFlow"] == {
        "dueNext7Days": {"count": 1, "amount": 20000.0},
        "dueNext30Days": {"count": 2, "amount": 50000.0},
    }
    assert len(result["observations"]) == 3
    assert result["observations"][0]["type"] == "warning"
    assert "2 overdue invoices" in result["observations"][0]["message"]

    follow_ups = result["followUpRecommendations"]
    assert len(follow_ups) == 3
    assert follow_ups[0]["invoiceNumber"] == "INV-2026-002"
    assert follow_ups[0]["priority"] == "high"
    assert follow_ups[0]["daysOverdue"] == 10
    assert follow_ups[1]["invoiceNumber"] == "INV-2026-003"
    assert follow_ups[1]["priority"] == "high"
    assert follow_ups[1]["daysOverdue"] == 6
    assert follow_ups[2]["invoiceNumber"] == "INV-2026-004"
    assert follow_ups[2]["priority"] == "medium"
    assert follow_ups[2]["daysUntilDue"] == 4


def test_analyze_all_paid():
    sample = [
        {
            "invoiceNumber": "INV-2026-010",
            "clientName": "Acme",
            "amount": 5000,
            "dueDate": "2026-12-01",
            "status": "Paid",
        }
    ]
    result = analyze_invoices(sample, as_of=date(2026, 12, 26))
    assert result["collectionRate"] == 100.0
    assert result["overdueInvoiceCount"] == 0
    assert result["observations"][0]["title"] == "All invoices collected"


def test_post_analyze_endpoint_success():
    payload = {
        "invoices": [
            {
                "invoiceNumber": "INV-2026-101",
                "clientName": "Apex Corp",
                "amount": 12500.5,
                "dueDate": "2026-12-31T00:00:00.000Z",
                "status": "Pending",
                "_id": "ignored-mongo-id",
            }
        ]
    }
    response = client.post("/analyze", json=payload)
    assert response.status_code == 200
    body = response.json()
    assert body["success"] is True
    assert body["data"]["totalInvoiceCount"] == 1
    assert body["data"]["totalInvoicedAmount"] == 12500.5
    assert body["data"]["totalPendingAmount"] == 12500.5


def test_post_analyze_endpoint_empty():
    response = client.post("/analyze", json={"invoices": []})
    assert response.status_code == 200
    assert response.json()["data"]["totalInvoiceCount"] == 0


def test_post_analyze_endpoint_rejects_invalid_input():
    bad_cases = [
        {"invoices": [{"invoiceNumber": "INV-1", "clientName": "A", "amount": -50, "dueDate": "2026-12-20", "status": "Pending"}]},
        {"invoices": [{"invoiceNumber": "INV-1", "clientName": "A", "amount": 50, "dueDate": "not-a-date", "status": "Pending"}]},
        {"invoices": [{"invoiceNumber": "INV-1", "clientName": "A", "amount": 50, "dueDate": "2026-12-20", "status": "Unknown"}]},
        {"invoices": [{"invoiceNumber": "   ", "clientName": "A", "amount": 50, "dueDate": "2026-12-20", "status": "Paid"}]},
    ]
    for case in bad_cases:
        response = client.post("/analyze", json=case)
        assert response.status_code == 422
