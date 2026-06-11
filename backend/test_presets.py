import sys
from app.services.math_engine import evaluate_function

presets = [
    # Activation Functions (2D)
    ("Sigmoid", "sigmoid(x)", "2D", [-6, 6], None),
    ("ReLU", "relu(x)", "2D", [-5, 5], None),
    ("Leaky ReLU", "leaky_relu(x, 0.1)", "2D", [-5, 5], None),
    ("ELU", "elu(x, 1.0)", "2D", [-5, 5], None),
    ("SELU", "selu(x)", "2D", [-5, 5], None),
    ("GELU", "gelu(x)", "2D", [-5, 5], None),
    ("SiLU / Swish", "silu(x)", "2D", [-5, 5], None),
    ("Mish", "mish(x)", "2D", [-5, 5], None),
    ("Softplus", "softplus(x)", "2D", [-5, 5], None),
    ("Tanh", "tanh(x)", "2D", [-4, 4], None),
    ("Step", "step(x)", "2D", [-2, 2], None),
    
    # Activation Functions (3D)
    ("Sigmoid 3D", "sigmoid(x + y)", "3D", [-3, 3], [-3, 3]),
    ("ReLU 3D", "relu(x + y)", "3D", [-3, 3], [-3, 3]),
    
    # Loss Functions (2D & 3D)
    ("L2 Loss / MSE (2D)", "x**2", "2D", [-3, 3], None),
    ("L2 Loss / MSE (3D)", "(x - y)**2", "3D", [-3, 3], [-3, 3]),
    ("L1 Loss / MAE (2D)", "abs(x)", "2D", [-3, 3], None),
    ("L1 Loss / MAE (3D)", "abs(x - y)", "3D", [-3, 3], [-3, 3]),
    ("Huber Loss (2D)", "huber(x, 1.0)", "2D", [-3, 3], None),
    ("Huber Loss (3D)", "huber(x - y, 1.0)", "3D", [-3, 3], [-3, 3]),
    ("BCE (Target = 1)", "-log(sigmoid(x))", "2D", [-5, 5], None),
    ("BCE Landscape", "-(y * log(x) + (1 - y) * log(1 - x))", "3D", [0.01, 0.99], [0, 1]),
    
    # Optimization Landscapes (3D)
    ("Saddle Point", "x**2 - y**2", "3D", [-5, 5], [-5, 5]),
    ("Rastrigin", "20 + (x**2 - 10*cos(2*pi*x)) + (y**2 - 10*cos(2*pi*y))", "3D", [-5.12, 5.12], [-5.12, 5.12]),
    ("Rosenbrock", "(1 - x)**2 + 100*(y - x**2)**2", "3D", [-2, 2], [-1, 3]),
    ("Ackley", "-20*exp(-0.2*sqrt(0.5*(x**2 + y**2))) - exp(0.5*(cos(2*pi*x) + cos(2*pi*y))) + E + 20", "3D", [-5, 5], [-5, 5]),
    ("Beale", "(1.5 - x + x*y)**2 + (2.25 - x + x*y**2)**2 + (2.625 - x + x*y**3)**2", "3D", [-4.5, 4.5], [-4.5, 4.5]),
    ("Sphere", "x**2 + y**2", "3D", [-5, 5], [-5, 5])
]

failed = False
for label, expr, dim, x_range, y_range in presets:
    try:
        res = evaluate_function(expr, dim, x_range, y_range, 20)
        # Verify result contains correct keys
        if dim == "2D":
            assert "x" in res and "y" in res and res.get("z") is None
            # Check for NaN/Inf cleanup
            assert all(v is None or isinstance(v, float) for v in res["x"])
            assert all(v is None or isinstance(v, float) for v in res["y"])
        else:
            assert "x" in res and "y" in res and "z" in res
            # Check grid shapes
            assert len(res["x"]) == 20 and len(res["x"][0]) == 20
        
        print(f"✅ {label:25} ({dim}): PASSED (expr: '{expr}')")
    except Exception as e:
        print(f"❌ {label:25} ({dim}): FAILED (expr: '{expr}') - Error: {e}")
        failed = True

if failed:
    sys.exit(1)
print("\n🎉 All presets evaluated successfully!")
