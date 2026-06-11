"""Functions API endpoints."""

import logging

from fastapi import APIRouter, HTTPException, Request, status
from fastapi.responses import JSONResponse

from app.models.schemas import EvaluateRequest, EvaluateResponse
from app.services.math_engine import evaluate_function

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post(
    "/functions/evaluate",
    response_model=EvaluateResponse,
    status_code=status.HTTP_200_OK,
    summary="Evaluate a mathematical function",
    description="Evaluates a mathematical expression and returns coordinate arrays",
)
async def evaluate(
    request: EvaluateRequest,
) -> EvaluateResponse:
    """
    Evaluate a mathematical function expression.

    Parameters:
        request: The evaluation request containing expression, dimension, ranges, and resolution.

    Returns:
        EvaluateResponse with x, y coordinates (2D) or x, y, z grids (3D).
        Null values in coordinate arrays indicate points where the function is undefined.

    Raises:
        HTTPException: If expression parsing or evaluation fails.
    """
    try:
        result = evaluate_function(
            expression=request.expression,
            dimension=request.dimension,
            x_range=request.x_range,
            y_range=request.y_range,
            resolution=request.resolution,
        )

        return EvaluateResponse(
            x=result["x"],
            y=result["y"],
            z=result.get("z"),
            dimension=request.dimension,
            expression=request.expression,
        )

    except ValueError as e:
        logger.warning(f"Validation error: {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "message": "Invalid input",
                "error": str(e),
                "suggestion": _get_suggestion(str(e)),
            },
        )

    except Exception as e:
        logger.error(f"Evaluation error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={
                "message": "Failed to evaluate expression",
                "error": str(e),
                "suggestion": "Ensure the expression uses valid mathematical syntax "
                "(sin, cos, tan, exp, log, sqrt, etc.) with variable 'x' for 2D "
                "or 'x' and 'y' for 3D.",
            },
        )


def _get_suggestion(error_msg: str) -> str:
    """Generate a helpful suggestion based on the error message."""
    error_lower = error_msg.lower()

    if "variable 'y'" in error_msg and "2d" in error_lower:
        return "Switch to 3D mode to use expressions with both x and y variables."
    if "disallowed pattern" in error_msg or "unknown symbol" in error_msg:
        return "Only mathematical expressions with x, y, and standard functions " \
               "(sin, cos, tan, exp, log, sqrt, abs, etc.) are allowed."
    if "failed to parse" in error_msg:
        return "Check your expression syntax. Use ** for exponents (x**2), " \
               "and standard function names (sin, cos, exp, log, sqrt)."
    if "failed to compile" in error_msg:
        return "The expression couldn't be turned into a computable function. " \
               "Make sure you're using the right variables (x for 2D, x and y for 3D)."
    if "failed to evaluate" in error_msg:
        return "Check that the expression uses the correct variables for the dimension " \
               "(x for 2D, x and y for 3D)."
    if "y_range is required" in error_msg:
        return "Provide a y_range when using 3D mode, e.g. [-10, 10]."
    return "Check your expression syntax and parameter ranges."