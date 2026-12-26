"""FastAPI entry point for the InvoicePilot-AI deterministic analytics service."""

from __future__ import annotations

import math
from typing import Literal

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict, Field, field_validator

from .analyzer import analyze_invoices, parse_due_date

app = FastAPI(
    title="InvoicePilot-AI Analytics Service",
    description="Deterministic invoice insights, overdue detection, and cash-flow analysis.",
    version="1.0.0",
)


class InvoiceInput(BaseModel):
    model_config = ConfigDict(extra="ignore")

    invoiceNumber: str = Field(..., min_length=1, description="Unique invoice number.")
    clientName: str = Field(..., min_length=1, description="Client or company name.")
    amount: float = Field(..., ge=0, description="Non-negative invoice amount.")
    dueDate: str = Field(..., min_length=1, description="ISO date or timestamp string.")
    status: Literal["Pending", "Paid", "Overdue"] = Field(..., description="Invoice status.")

    @field_validator("invoiceNumber", "clientName")
    @classmethod
    def must_not_be_blank(cls, value: str) -> str:
        trimmed = value.strip()
        if not trimmed:
            raise ValueError("Field must not be blank.")
        return trimmed

    @field_validator("amount")
    @classmethod
    def must_be_finite(cls, value: float) -> float:
        if not math.isfinite(value):
            raise ValueError("Amount must be a finite number.")
        return value

    @field_validator("dueDate")
    @classmethod
    def must_be_valid_date(cls, value: str) -> str:
        parse_due_date(value)
        return value.strip()


class AnalyzeRequest(BaseModel):
    invoices: list[InvoiceInput] = Field(
        default_factory=list,
        description="List of invoices to analyze.",
    )


@app.get("/health")
def health_check() -> dict[str, str]:
    """Health-check endpoint for service availability monitoring."""
    return {
        "status": "ok",
        "service": "invoicepilot-ai-service",
    }


@app.post("/analyze")
def analyze(payload: AnalyzeRequest) -> dict[str, object]:
    """Analyze a list of invoices and return deterministic financial insights."""
    try:
        invoice_dicts = [invoice.model_dump() for invoice in payload.invoices]
        analysis = analyze_invoices(invoice_dicts)
        return {
            "success": True,
            "message": "Invoice analysis completed successfully.",
            "data": analysis,
        }
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
