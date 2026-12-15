// A row that wraps, 300 points wide, holding an item that can grow and shrink
// from a 200-point flex basis, then a 150-point item that can't flex. The two
// bases add up to 350, more than the row, so CSS breaks the line before the
// second item and grows the first to the row's 300 points (expected.html).
// Yoga does that only when the first item can't shrink.
import Yoga, { Direction, FlexDirection, Wrap } from 'yoga-layout';

function layOut(flexShrink) {
  const row = Yoga.Node.create();
  row.setWidth(300);
  row.setFlexDirection(FlexDirection.Row);
  row.setFlexWrap(Wrap.Wrap);

  const flexible = Yoga.Node.create();
  flexible.setFlexGrow(1);
  flexible.setFlexShrink(flexShrink);
  flexible.setFlexBasis(200);
  flexible.setHeight(20);
  row.insertChild(flexible, 0);

  const fixed = Yoga.Node.create();
  fixed.setWidth(150);
  fixed.setHeight(20);
  row.insertChild(fixed, 1);

  row.calculateLayout(undefined, undefined, Direction.LTR);
  const box = (node) => {
    const { left, top, width } = node.getComputedLayout();
    return `left ${left}, top ${top}, width ${width}`;
  };
  console.log(`First item with flexShrink: ${flexShrink}`);
  console.log(`  first item:  ${box(flexible)}`);
  console.log(`  second item: ${box(fixed)}`);
  row.freeRecursive();
}

layOut(1);
layOut(0);
