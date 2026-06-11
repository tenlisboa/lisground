import argparse
import sys
import numpy as np
import plotly.graph_objects as go
import sympy as sp

def main():
    parser = argparse.ArgumentParser(description="Renderiza funções matemáticas em gráficos 2D ou 3D.")
    parser.add_argument("expressao", type=str, help="A expressão matemática (ex: 'x**2' ou 'y = x**2')")
    parser.add_argument("--dim", type=str, choices=["2D", "3D"], default="2D", help="Dimensão da projeção (padrão: 2D)")
    parser.add_argument("--limit", type=int, default=10, help="Limite dos eixos cartesiano (padrão: ±10)")

    args = parser.parse_args()

    expr_str = args.expressao
    dim = args.dim.upper()
    limit = args.limit

    # Limpeza do sinal de igualdade, se presente
    if "=" in expr_str:
        expr_str = expr_str.split("=")[1].strip()

    x, y = sp.symbols('x y')

    # Validação
    try:
        expr = sp.sympify(expr_str)
    except Exception as e:
        print(f"Erro de sintaxe: {e}")
        sys.exit(1)

    fig = go.Figure()

    if dim == "2D":
        f = sp.lambdify(x, expr, modules=['numpy', 'math'])
        x_vals = np.linspace(-limit, limit, 500)

        try:
            y_vals = f(x_vals)
            if np.isscalar(y_vals):
                y_vals = np.full_like(x_vals, float(y_vals))

            fig.add_trace(go.Scatter(x=x_vals, y=y_vals, mode='lines', name=expr_str))
            fig.update_layout(title=f"Projeção 2D: f(x) = {expr_str}", xaxis_title="x", yaxis_title="f(x)")
        except Exception as e:
            print(f"Erro no cálculo 2D. Certifique-se de usar apenas a variável 'x'. Detalhe: {e}")
            sys.exit(1)

    elif dim == "3D":
        f = sp.lambdify((x, y), expr, modules=['numpy', 'math'])
        grid_res = 100
        x_vals = np.linspace(-limit, limit, grid_res)
        x_grid, y_grid = np.meshgrid(x_vals, x_vals)

        try:
            z_vals = f(x_grid, y_grid)
            if np.isscalar(z_vals):
                z_vals = np.full_like(x_grid, float(z_vals))

            fig.add_trace(go.Surface(x=x_grid, y=y_grid, z=z_vals, colorscale='Viridis'))
            fig.update_layout(
                title=f"Projeção 3D: f(x,y) = {expr_str}",
                scene=dict(xaxis_title="x", yaxis_title="y", zaxis_title="f(x,y)")
            )
        except Exception as e:
            print(f"Erro no cálculo 3D. Certifique-se de usar as variáveis 'x' e 'y'. Detalhe: {e}")
            sys.exit(1)

    # Abre o gráfico no navegador padrão
    fig.show()

if __name__ == "__main__":
    main()
