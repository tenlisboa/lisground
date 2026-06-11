"""Pydantic models for request/response validation."""

from typing import Any, Literal

from pydantic import BaseModel, Field, field_validator


class EvaluateRequest(BaseModel):
    """Request model for function evaluation endpoint."""

    expression: str = Field(
        ...,
        description="Mathematical expression (e.g., 'x**2 + y**2')",
        examples=["x**2", "sin(x)", "x**2 + y**2"],
    )
    dimension: Literal["2D", "3D"] = Field(
        ...,
        description="Dimension of the projection",
    )
    x_range: list[float] = Field(
        ...,
        description="Range for x values [min, max]",
        min_length=2,
        max_length=2,
        examples=[[-10, 10]],
    )
    y_range: list[float] | None = Field(
        default=None,
        description="Range for y values [min, max] (required for 3D)",
        min_length=2,
        max_length=2,
        examples=[[-10, 10]],
    )
    resolution: int = Field(
        default=100,
        description="Number of points to evaluate (10-1000)",
        ge=10,
        le=1000,
        examples=[100],
    )

    @field_validator("expression")
    @classmethod
    def validate_expression_not_empty(cls, v: str) -> str:
        """Ensure expression is not empty or whitespace-only."""
        v = v.strip()
        if not v:
            raise ValueError("Expression cannot be empty")
        return v

    @field_validator("x_range")
    @classmethod
    def validate_x_range_order(cls, v: list[float]) -> list[float]:
        """Ensure x_range min < max."""
        if len(v) >= 2 and v[0] >= v[1]:
            raise ValueError("x_range[0] must be less than x_range[1]")
        return v

    @field_validator("y_range")
    @classmethod
    def validate_y_range_order(cls, v: list[float] | None) -> list[float] | None:
        """Ensure y_range min < max if provided."""
        if v is not None and len(v) >= 2 and v[0] >= v[1]:
            raise ValueError("y_range[0] must be less than y_range[1]")
        return v


class EvaluateResponse(BaseModel):
    """Response model for function evaluation endpoint.

    Coordinate arrays may contain null values where the function
    is undefined (e.g., log of negative numbers, division by zero).
    """

    x: list[Any] = Field(
        ...,
        description="X coordinates (list for 2D, nested list for 3D). Null values indicate undefined points.",
    )
    y: list[Any] = Field(
        ...,
        description="Y coordinates (list for 2D, nested list for 3D). Null values indicate undefined points.",
    )
    z: list[list[Any]] | None = Field(
        default=None,
        description="Z values grid (only for 3D). Null values indicate undefined points.",
    )
    dimension: Literal["2D", "3D"] = Field(
        ...,
        description="Dimension of the data",
    )
    expression: str = Field(
        ...,
        description="Original expression evaluated",
    )


class ErrorResponse(BaseModel):
    """Error response model."""

    detail: dict[str, Any] = Field(
        ...,
        description="Error details with message, error type, and suggestion",
    )


class HealthResponse(BaseModel):
    """Health check response model."""

    status: str = Field(default="healthy", description="Service health status")


class MessageResponse(BaseModel):
    """Generic message response model."""

    message: str = Field(..., description="Response message")