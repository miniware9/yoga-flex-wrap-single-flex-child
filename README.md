# Yoga breaks a wrapping row's line as if its one flexible item had a zero flex basis

In a row with `flexWrap: 'wrap'`, an item that can both grow and shrink, alone in its row in having a flex factor, doesn't claim its `flexBasis` when Yoga decides what fits on a line, so the item after it stays on its line where CSS moves it to the next.

Versions: `yoga-layout` 3.2.1 from npm, run with Node 26. The shortcut that causes it is unchanged in Yoga's `main` at `b38f93241eed` and in React Native 0.88.1's copy of Yoga. The expected layout is Chrome 158's.

## Steps

1. `npm install`
2. `npm run repro`, which lays out two rows 300 points wide, each holding an item with `flexGrow: 1` and `flexBasis: 200`, then an item 150 points wide that can't flex. The first item has `flexShrink: 1` in the first row and `flexShrink: 0` in the second.
3. Open `expected.html` in a browser: the same rows in CSS, with the boxes the browser gave them printed under them.

## Expected

Both rows lay out alike. The first item's basis and the second item's width add up to 350, more than the row's 300, so the second item goes to the next line and the first grows to fill its own. That is what Chrome draws for both:

```
First item with flexShrink: 1
  first item:  left 0, top 0, width 300
  second item: left 0, top 20, width 150
```

## Actual

Yoga gives that answer for the row whose first item has `flexShrink: 0`. With `flexShrink: 1`, both items share the first line, and the first is 150 wide:

```
First item with flexShrink: 1
  first item:  left 0, top 0, width 150
  second item: left 150, top 0, width 150
```

## Cause

`computeFlexBasisForChildren` (`yoga/algorithm/FlexBasis.h` on `main`, `CalculateLayout.cpp` in older releases) looks for a single child with both a grow and a shrink factor whenever the node's main axis is sized exactly (`SizingMode::StretchFit`). It gives that child a computed flex basis of 0 rather than measuring it, since, as its comment says, the child will be flexed "to exactly match the remaining space". That holds on a single line. In a row that wraps, `calculateFlexLine` (`FlexLine.cpp`) decides which items share a line from each item's computed flex basis held to its minimum and maximum, so the zero basis lets the next item onto the line. CSS breaks lines by each item's hypothetical main size, its flex base size held to its minimum and maximum ([css-flexbox-1 §9.3](https://www.w3.org/TR/css-flexbox-1/#algo-line-break), step 5). The shortcut never reads the node's `flexWrap`.

With `flexShrink: 0` the item doesn't qualify for the shortcut, its basis is resolved, and the line breaks as in CSS, so leaving the shrink factor off works around it.
