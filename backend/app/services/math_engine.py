"""Mathematical expression evaluation engine using SymPy."""

import re
from typing import Any, Literal, TypedDict

import numpy as np
import sympy as sp


class EvaluationResult2D(TypedDict):
    """Result type for 2D function evaluation."""

    x: list[float | None]
    y: list[float | None]


class EvaluationResult3D(TypedDict):
    """Result type for 3D function evaluation."""

    x: list[list[float | None]]
    y: list[list[float | None]]
    z: list[list[float | None]]


EvaluationResult = EvaluationResult2D | EvaluationResult3D

# Allowed mathematical symbols and functions for safe evaluation
_ALLOWED_SYMBOLS = {"x", "y"}
_ALLOWED_FUNCTIONS = {
    "sin", "cos", "tan", "cot", "sec", "csc",
    "asin", "acos", "atan", "atan2",
    "sinh", "cosh", "tanh",
    "exp", "log", "ln",
    "sqrt", "cbrt", "root",
    "abs", "sign", "floor", "ceil",
    "pi", "E", "I", "oo",
    "Max", "Min",
    "factorial",
    # ML/AI Activation and Loss Functions
    "sigmoid", "relu", "leaky_relu", "elu", "selu",
    "gelu", "silu", "swish", "mish", "softplus",
    "step", "huber",
}

# Custom SymPy implementations for ML/AI functions
_ML_FUNCTIONS = {
    "sigmoid": lambda x: 1 / (1 + sp.exp(-x)),
    "relu": lambda x: sp.Max(0, x),
    "leaky_relu": lambda x, alpha=0.01: sp.Max(alpha * x, x),
    "elu": lambda x, alpha=1.0: sp.Piecewise((x, x > 0), (alpha * (sp.exp(x) - 1), True)),
    "selu": lambda x: 1.05070098 * sp.Piecewise((x, x > 0), (1.67326324 * (sp.exp(x) - 1), True)),
    "gelu": lambda x: 0.5 * x * (1 + sp.tanh(0.79788456 * (x + 0.044715 * x**3))),
    "silu": lambda x: x / (1 + sp.exp(-x)),
    "swish": lambda x, beta=1.0: x / (1 + sp.exp(-beta * x)),
    "mish": lambda x: x * sp.tanh(sp.log(1 + sp.exp(x))),
    "softplus": lambda x: sp.log(1 + sp.exp(x)),
    "step": lambda x: sp.Piecewise((0, x < 0), (1, True)),
    "huber": lambda x, delta=1.0: sp.Piecewise((0.5 * x**2, sp.Abs(x) <= delta), (delta * (sp.Abs(x) - 0.5 * delta), True)),
}

# Regex to extract only allowed identifiers from an expression
_IDENTIFIER_RE = re.compile(r"\b([a-zA-Z_]\w*)\b")


def _clean_expression(expression: str) -> str:
    """Clean the expression, removing common prefixes like 'y=' or 'f(x)='.

    Only strips known function-notation prefixes, not arbitrary '=' signs
    which could appear in valid expressions.
    """
    expression = expression.strip()

    # Match patterns like "y = ...", "f(x) = ...", "z = ..."
    # Only strip if the left side is a simple variable or f(x) notation
    prefix_match = re.match(r"^(?:[a-zA-Z]\s*=\s*|f\s*\([^)]*\)\s*=\s*)", expression)
    if prefix_match:
        expression = expression[prefix_match.end():]

    return expression.strip()


def _validate_expression_safety(expression: str) -> None:
    """Validate that an expression only uses allowed mathematical symbols and functions.

    Prevents arbitrary code execution by rejecting expressions that contain
    Python builtins, imports, or other dangerous constructs.
    """
    # Quick reject for common attack patterns
    dangerous_patterns = [
        r"__",           # dunder methods
        r"import",       # imports
        r"exec",         # exec
        r"eval",         # eval
        r"open",         # file access
        r"compile",      # code compilation
        r"\[",           # indexing (could access __builtins__)
        r"\{",           # dict literals
        r"lambda",       # lambda functions
        r"\.[a-zA-Z_]",   # attribute access (os.system, etc.)
    ]
    for pattern in dangerous_patterns:
        if re.search(pattern, expression):
            raise ValueError(
                f"Expression contains disallowed pattern '{pattern}'. "
                "Only mathematical expressions using x, y, and standard math "
                "functions (sin, cos, exp, log, sqrt, etc.) are allowed."
            )

    # Check all identifiers in the expression
    identifiers = set(_IDENTIFIER_RE.findall(expression))

    for ident in identifiers:
        if ident in _ALLOWED_SYMBOLS:
            continue
        if ident in _ALLOWED_FUNCTIONS:
            continue
        # Reject any identifier not in our allowlist
        raise ValueError(
            f"Unknown symbol or function '{ident}' in expression. "
            "Only variables 'x' (and 'y' for 3D) and standard math functions "
            "(sin, cos, tan, exp, log, sqrt, abs, etc.) are allowed."
        )


def _validate_variables(expression: str, dimension: Literal["2D", "3D"]) -> None:
    """Validate that the expression uses the correct variables for its dimension.

    2D expressions should only reference 'x'.
    3D expressions should reference both 'x' and 'y' (or at least 'x').
    """
    expr_str = expression.strip()

    # Parse to check which free symbols the expression uses
    try:
        parsed = sp.sympify(expr_str, locals={})
    except (sp.SympifyError, SyntaxError):
        # If we can't parse it here, let the main parse function handle the error
        return

    free_symbols = {str(s) for s in parsed.free_symbols}

    if dimension == "2D":
        if "y" in free_symbols:
            raise ValueError(
                "Expression contains variable 'y' but dimension is set to 2D. "
                "Switch to 3D mode to use expressions with both x and y."
            )
    elif dimension == "3D":
        # 3D expressions can use just x (e.g., surfaces of revolution)
        # but if they reference y, that's fine too
        pass


def _validate_ranges(
    x_range: list[float],
    y_range: list[float] | None,
    dimension: Literal["2D", "3D"],
) -> tuple[tuple[float, float], tuple[float, float] | None]:
    """Validate and return normalized range tuples."""
    if len(x_range) != 2:
        raise ValueError("x_range must contain exactly 2 values [min, max]")

    x_min, x_max = x_range
    x_tuple = (float(x_min), float(x_max))

    y_tuple: tuple[float, float] | None = None
    if dimension == "3D":
        if y_range is None:
            raise ValueError("y_range is required for 3D evaluation")
        if len(y_range) != 2:
            raise ValueError("y_range must contain exactly 2 values [min, max]")
        y_min, y_max = y_range
        y_tuple = (float(y_min), float(y_max))

    return x_tuple, y_tuple


def _parse_expression(expression: str) -> sp.Expr:
    """Parse a mathematical expression using SymPy with a restricted namespace.

    Uses locals={} to prevent access to Python builtins via SymPy's parser.
    """
    # Build a safe locals dict with only allowed functions
    safe_locals: dict[str, Any] = {}
    for func_name in _ALLOWED_FUNCTIONS:
        if func_name in _ML_FUNCTIONS:
            safe_locals[func_name] = _ML_FUNCTIONS[func_name]
        elif func_name == "abs":
            safe_locals[func_name] = sp.Abs
        elif func_name == "ceil":
            safe_locals[func_name] = sp.ceiling
        elif hasattr(sp, func_name):
            safe_locals[func_name] = sp.sympify(func_name, locals={})
        elif func_name in ("sin", "cos", "tan", "asin", "acos", "atan",
                           "sinh", "cosh", "tanh", "exp", "log", "ln",
                           "sqrt", "abs", "floor", "ceil", "factorial",
                           "Max", "Min"):
            safe_locals[func_name] = getattr(sp, func_name, None)

    try:
        return sp.sympify(expression, locals=safe_locals)
    except sp.SympifyError as e:
        raise ValueError(f"Failed to parse expression: {e}") from e


def evaluate_function(
    expression: str,
    dimension: Literal["2D", "3D"],
    x_range: list[float],
    y_range: list[float] | None,
    resolution: int,
) -> EvaluationResult:
    """
    Evaluate a mathematical function and return coordinate arrays.

    Args:
        expression: Mathematical expression (e.g., "x**2 + y**2")
        dimension: "2D" or "3D"
        x_range: Range for x values [min, max]
        y_range: Range for y values [min, max] (required for 3D)
        resolution: Number of points (10-1000)

    Returns:
        Dictionary containing x, y (2D) or x, y, z grids (3D).
        NaN and Inf values are replaced with null.

    Raises:
        ValueError: If input validation fails or expression is invalid
    """
    # Validate resolution
    if not 10 <= resolution <= 1000:
        raise ValueError("resolution must be between 10 and 1000")

    x_tuple, y_tuple = _validate_ranges(x_range, y_range, dimension)

    # Clean and validate expression
    clean_expr = _clean_expression(expression)
    _validate_expression_safety(clean_expr)
    _validate_variables(clean_expr, dimension)

    # Parse expression
    expr = _parse_expression(clean_expr)

    x_sym, y_sym = sp.symbols("x y")

    if dimension == "2D":
        return _evaluate_2d(
            expr=expr,
            x_range=x_tuple,
            resolution=resolution,
            x_sym=x_sym,
        )
    else:
        if y_tuple is None:
            raise ValueError("y_range is required for 3D evaluation")
        return _evaluate_3d(
            expr=expr,
            x_range=x_tuple,
            y_range=y_tuple,
            resolution=resolution,
            x_sym=x_sym,
            y_sym=y_sym,
        )


def _sanitize_values(obj):
    """Recursively convert numpy/SymPy types to native Python floats.

    Replaces NaN and Inf values with None (null in JSON) so the frontend
    can handle them gracefully instead of crashing Three.js.
    """
    if isinstance(obj, (np.ndarray, list)):
        return [_sanitize_values(item) for item in obj]
    if hasattr(obj, "item"):  # numpy scalar
        obj = float(obj.item())
    elif isinstance(obj, (int, float)):
        obj = float(obj)

    # Replace NaN and Inf with None for safe JSON serialization
    if obj is not None and isinstance(obj, float):
        if np.isnan(obj) or np.isinf(obj):
            return None

    return obj


def _evaluate_2d(
    expr: sp.Expr,
    x_range: tuple[float, float],
    resolution: int,
    x_sym: sp.Symbol,
) -> EvaluationResult2D:
    """
    Evaluate a 2D function f(x).

    Args:
        expr: Parsed SymPy expression
        x_range: (min, max) for x values
        resolution: Number of points
        x_sym: SymPy x symbol

    Returns:
        Dictionary with x and y coordinate lists (None for invalid values)
    """
    try:
        f = sp.lambdify(x_sym, expr, modules=["numpy", "math"])
    except Exception as e:
        raise ValueError(f"Failed to compile 2D function: {e}") from e

    x_vals = np.linspace(x_range[0], x_range[1], resolution)

    try:
        y_vals = f(x_vals)
        if np.isscalar(y_vals):
            y_vals = np.full_like(x_vals, float(y_vals))
    except Exception as e:
        raise ValueError(
            f"Failed to evaluate 2D function. "
            f"Ensure only 'x' is used: {e}"
        ) from e

    # Replace NaN/Inf with None for safe serialization
    y_real = np.real(y_vals)

    return {
        "x": _sanitize_values(x_vals.tolist()),
        "y": _sanitize_values(y_real.tolist()),
    }


def _evaluate_3d(
    expr: sp.Expr,
    x_range: tuple[float, float],
    y_range: tuple[float, float],
    resolution: int,
    x_sym: sp.Symbol,
    y_sym: sp.Symbol,
) -> EvaluationResult3D:
    """
    Evaluate a 3D function f(x, y).

    Args:
        expr: Parsed SymPy expression
        x_range: (min, max) for x values
        y_range: (min, max) for y values
        resolution: Number of points per axis
        x_sym: SymPy x symbol
        y_sym: SymPy y symbol

    Returns:
        Dictionary with x, y, z grid arrays (None for invalid values)
    """
    try:
        f = sp.lambdify((x_sym, y_sym), expr, modules=["numpy", "math"])
    except Exception as e:
        raise ValueError(f"Failed to compile 3D function: {e}") from e

    x_vals = np.linspace(x_range[0], x_range[1], resolution)
    y_vals = np.linspace(y_range[0], y_range[1], resolution)
    x_grid, y_grid = np.meshgrid(x_vals, y_vals)

    try:
        z_vals = f(x_grid, y_grid)
        if np.isscalar(z_vals):
            z_vals = np.full_like(x_grid, float(z_vals))
    except Exception as e:
        raise ValueError(
            f"Failed to evaluate 3D function. "
            f"Ensure 'x' and 'y' are used: {e}"
        ) from e

    # Replace NaN/Inf with None for safe serialization
    z_real = np.real(z_vals)

    return {
        "x": _sanitize_values(x_grid.tolist()),
        "y": _sanitize_values(y_grid.tolist()),
        "z": _sanitize_values(z_real.tolist()),
    }