// GitHub schrijft formuleblokken als ```math; de formuleplugin kent enkel $$.
export function toonMathBlokkenAlsFormule(md) {
  md.core.ruler.push('studie-math', (state) => {
    for (const token of state.tokens) {
      if (token.type !== 'fence' || token.info.trim() !== 'math') continue;
      token.type = 'math_block';
      token.block = true;
    }
  });
}
