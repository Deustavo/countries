const CURVES = 9;
const STEPS = 120;

/** Maior distância do centro a um ponto da rosácea, em múltiplos do raio. */
export const ROSETTE_EXTENT = 1.148;

/**
 * Caminhos SVG de uma rosácea: curvas fechadas de 9 pontas, cada uma um pouco maior e mais
 * girada que a anterior. Uma casa decimal basta para o desenho e garante o mesmo texto no
 * servidor e no navegador, onde `Math.cos` pode diferir nos últimos dígitos.
 */
export function rosettePaths(centerX: number, centerY: number, radius: number): string[] {
  return Array.from({ length: CURVES }, (_, curve) => {
    const pointAt = (step: number) => {
      const angle = ((step % STEPS) / STEPS) * 2 * Math.PI;
      const wave = 0.3 * Math.cos(9 * angle + curve * 0.35) * (0.4 + curve * 0.07);
      const distance = radius * (0.62 + 0.03 * curve + wave);
      return {
        x: centerX + distance * Math.cos(angle),
        y: centerY + distance * Math.sin(angle),
      };
    };

    // Com trechos retos, 120 passos deixam as pontas visivelmente angulosas. Aqui, cada
    // dois passos viram uma curva quadrática que passa pelos três pontos, sem gastar mais
    // coordenadas.
    let path = `M${format(pointAt(0))}`;
    for (let step = 0; step < STEPS; step += 2) {
      const start = pointAt(step);
      const middle = pointAt(step + 1);
      const end = pointAt(step + 2);
      const control = {
        x: 2 * middle.x - (start.x + end.x) / 2,
        y: 2 * middle.y - (start.y + end.y) / 2,
      };
      path += `Q${format(control)} ${format(end)}`;
    }
    return `${path}Z`;
  });
}

function format({ x, y }: { x: number; y: number }): string {
  return `${x.toFixed(1)} ${y.toFixed(1)}`;
}
