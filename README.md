# Substation interlock

Refuses dangerous switching and finds the shortest safe order for repair work.

![Tool](report/figures/tool.png)

## Features

- Every device is an object with its own safety rule
- Keeps the loads supplied when this is possible
- Three substation layouts

## Results

| Layout | States checked | Dangerous states |
|---|---|---|
| Single bus with bypass | 102 | 0 |
| Two buses | 380 | 0 |
| Ring | 222 784 | 0 |

Method and limits: [report](report/report.pdf).

## Run it

Needs Node.js 22 or newer. There are no packages to install.

```
npm start              # http://127.0.0.1:4406
npm test
npm run experiments
```

For learning only. It does not replace the safety rules of a real substation.

Developed with AI assistance (Claude).
