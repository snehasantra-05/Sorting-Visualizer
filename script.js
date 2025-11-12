console.log("Script loaded.");

document.addEventListener("DOMContentLoaded", () => {
  // ===== Elements =====
  const intro = document.getElementById('intro');
  const enterBtn = document.getElementById('enter-btn');
  const visualizer = document.getElementById('visualizer');
  const stage = document.getElementById('stage');
  const algo = document.getElementById('algo');
  const size = document.getElementById('size');
  const speed = document.getElementById('speed');
  const generate = document.getElementById('generate');
  const start = document.getElementById('start');
  const reset = document.getElementById('reset');
  const pause = document.getElementById('pause');
  const applyInput = document.getElementById('applyInput');
  const customInput = document.getElementById('customInput');
  const toggleNumbers = document.getElementById('toggleNumbers');
  const toggleColorMode = document.getElementById('toggleColorMode');

// ===== Time Complexity Info Setup =====
const complexityInfo = document.getElementById("complexity-info");

const algorithmComplexities = {
  "bubble": {
    best: "O(n)",
    avg: "O(n²)",
    worst: "O(n²)"
  },
  "insertion": {
    best: "O(n)",
    avg: "O(n²)",
    worst: "O(n²)"
  },
  "selection": {
    best: "O(n²)",
    avg: "O(n²)",
    worst: "O(n²)"
  },
  "merge": {
    best: "O(n log n)",
    avg: "O(n log n)",
    worst: "O(n log n)"
  },
  "quick": {
    best: "O(n log n)",
    avg: "O(n log n)",
    worst: "O(n²)"
  },
  "heap": {
    best: "O(n log n)",
    avg: "O(n log n)",
    worst: "O(n log n)"
  },
  "shell": {
    best: "O(n log n)",
    avg: "O(n^(3/2))",
    worst: "O(n²)"
  }
};

function updateComplexity(selectedAlgo) {
  const info = algorithmComplexities[selectedAlgo];
  if (!info) return;

  // Glow animation for better feedback
  complexityInfo.classList.add("glow");
  setTimeout(() => complexityInfo.classList.remove("glow"), 800);

  complexityInfo.innerHTML = `
    <h3>Time Complexity — ${selectedAlgo} Sort</h3>
    <p><strong>Best:</strong> ${info.best}</p>
    <p><strong>Average:</strong> ${info.avg}</p>
    <p><strong>Worst:</strong> ${info.worst}</p>
  `;
}

// When dropdown changes
algo.addEventListener("change", (e) => {
  updateComplexity(e.target.value);
});

// Set initial complexity info on load
updateComplexity(algo.value);

  // ===== State =====
  let array = [];
  let delay = 50;
  let isPaused = false;
  let stopRequested = false;
  let showNumbers = true;
  let darkMode = true;

  // quick sanity logs
  console.log("DOM ready:", { intro, enterBtn, visualizer, stage });

  // ===== Launch Visualizer =====
  enterBtn.addEventListener('click', () => {
    console.log("Launch button clicked");
    intro.classList.add('hidden');
    visualizer.classList.remove('hidden');
    visualizer.style.display = 'flex';
    generateArray();
  });

  // ===== Generate & Draw =====
  function generateArray() {
    array = [];
    const n = Math.max(1, Number(size.value) || 20);
    for (let i = 0; i < n; i++) array.push(Math.floor(Math.random() * 90) + 10);
    drawArray();
  }

  function drawArray(highlights = {}) {
    stage.innerHTML = '';
    if (!array || array.length === 0) return;
    const max = Math.max(...array);
    const hideLabels = !showNumbers || array.length > 70;

    // compute each container width: we rely on flex; min-width in CSS prevents collapse
    array.forEach((v, i) => {
      const container = document.createElement('div');
      container.className = 'bar-container';

      const label = document.createElement('div');
      label.className = 'bar-label';
      label.textContent = v;
      if (hideLabels) label.classList.add('hidden');

      const bar = document.createElement('div');
      bar.className = 'bar';
      const scale = 4;
      const heightPx = (v / max) * 100 * scale;
      bar.style.height = `${heightPx}px`;
      bar.style.transition = "height 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)";

      if (highlights.compare?.includes(i)) bar.classList.add('compare');
      if (highlights.swap?.includes(i)) bar.classList.add('swap');
      if (highlights.sorted?.includes(i)) bar.classList.add('sorted');
      if (highlights.left?.includes(i)) bar.classList.add('left-part');
      if (highlights.right?.includes(i)) bar.classList.add('right-part');
      if (highlights.swap || highlights.compare) bar.classList.add('animated');

      container.appendChild(label);
      container.appendChild(bar);
      stage.appendChild(container);
    });
  }

  // ===== Sleep (pause/stop aware) =====
  async function sleep(ms) {
    while (isPaused) await new Promise(r => setTimeout(r, 100));
    if (stopRequested) throw new Error('stop');
    return new Promise(r => setTimeout(r, ms));
  }

  // ===== Controls =====
  pause.addEventListener('click', () => {
    isPaused = !isPaused;
    pause.textContent = isPaused ? 'Resume' : 'Pause';
  });

  reset.addEventListener('click', () => {
    stopRequested = true;
    isPaused = false;
    pause.textContent = 'Pause';
    generateArray();
  });

  applyInput.addEventListener('click', () => {
    const text = customInput.value.trim();
    if (!text) return alert('Please enter numbers separated by spaces or commas.');
    const parts = text.split(/[,\s]+/).map(Number).filter(n => !isNaN(n));
    if (parts.length === 0) return alert('Invalid input! Example: 12 5 9 3 15');
    array = parts;
    drawArray();
  });

  toggleNumbers.addEventListener('change', e => {
    showNumbers = e.target.checked;
    drawArray();
  });

  toggleColorMode.addEventListener('change', e => {
    darkMode = e.target.checked;
    if (darkMode) {
      document.body.classList.remove('light-mode');
      e.target.nextElementSibling.textContent = 'Dark Mode';
    } else {
      document.body.classList.add('light-mode');
      e.target.nextElementSibling.textContent = 'Light Mode';
    }
  });

  // ===== Sorting algorithms =====
  async function bubbleSort() {
    const n = array.length;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        drawArray({ compare: [j, j + 1] });
        await sleep(delay);
        if (array[j] > array[j + 1]) {
          [array[j], array[j + 1]] = [array[j + 1], array[j]];
          drawArray({ swap: [j, j + 1] });
          await sleep(delay);
        }
      }
    }
    drawArray({ sorted: [...Array(n).keys()] });
  }

  async function selectionSort() {
    const n = array.length;
    for (let i = 0; i < n; i++) {
      let min = i;
      for (let j = i + 1; j < n; j++) {
        drawArray({ compare: [j, min] });
        await sleep(delay);
        if (array[j] < array[min]) min = j;
      }
      [array[i], array[min]] = [array[min], array[i]];
      drawArray({ swap: [i, min] });
      await sleep(delay);
    }
    drawArray({ sorted: [...Array(array.length).keys()] });
  }

  async function insertionSort() {
    for (let i = 1; i < array.length; i++) {
      let key = array[i];
      let j = i - 1;
      while (j >= 0 && array[j] > key) {
        drawArray({ compare: [j, i] });
        await sleep(delay);
        array[j + 1] = array[j];
        j--;
        drawArray({ swap: [j + 1, j + 2] });
      }
      array[j + 1] = key;
    }
    drawArray({ sorted: [...Array(array.length).keys()] });
  }

  async function quickSort(l = 0, r = array.length - 1) {
    if (l >= r) return;
    let pivot = array[r];
    let i = l;
    for (let j = l; j < r; j++) {
      drawArray({ compare: [j, r] });
      await sleep(delay);
      if (array[j] < pivot) {
        [array[i], array[j]] = [array[j], array[i]];
        i++;
        drawArray({ swap: [i, j] });
      }
    }
    [array[i], array[r]] = [array[r], array[i]];
    drawArray({ swap: [i, r] });
    await sleep(delay);
    await quickSort(l, i - 1);
    await quickSort(i + 1, r);
  }

  async function heapSort() {
    const n = array.length;
    const heapify = async (n, i) => {
      let largest = i;
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      if (l < n && array[l] > array[largest]) largest = l;
      if (r < n && array[r] > array[largest]) largest = r;
      if (largest !== i) {
        [array[i], array[largest]] = [array[largest], array[i]];
        drawArray({ swap: [i, largest] });
        await sleep(delay);
        await heapify(n, largest);
      }
    };
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) await heapify(n, i);
    for (let i = n - 1; i > 0; i--) {
      [array[0], array[i]] = [array[i], array[0]];
      drawArray({ swap: [0, i] });
      await sleep(delay);
      await heapify(i, 0);
    }
    drawArray({ sorted: [...Array(array.length).keys()] });
  }

  async function mergeSort() {
    async function mergeRec(l, r) {
      if (l >= r) return;
      const mid = Math.floor((l + r) / 2);
      await mergeRec(l, mid);
      await mergeRec(mid + 1, r);
      await merge(l, mid, r);
    }
    async function merge(l, mid, r) {
      const left = array.slice(l, mid + 1);
      const right = array.slice(mid + 1, r + 1);
      let i = 0, j = 0, k = l;
      while (i < left.length || j < right.length) {
        const leftIdxs = Array.from({length:left.length}, (_,x)=>l+x);
        const rightIdxs = Array.from({length:right.length}, (_,x)=>mid+1+x);
        drawArray({ left: leftIdxs, right: rightIdxs });
        await sleep(delay);
        if (i < left.length && (j >= right.length || left[i] <= right[j])) {
          array[k++] = left[i++];
        } else {
          array[k++] = right[j++];
        }
        drawArray({ swap: [k-1] });
        await sleep(delay);
      }
    }
    await mergeRec(0, array.length - 1);
    drawArray({ sorted: [...Array(array.length).keys()] });
  }

  // ===== Start handler =====
  start.addEventListener('click', async () => {
    delay = Math.max(1, 210 - Number(speed.value || 50));
    stopRequested = false;
    try {
      switch (algo.value) {
        case 'bubble': await bubbleSort(); break;
        case 'selection': await selectionSort(); break;
        case 'insertion': await insertionSort(); break;
        case 'merge': await mergeSort(); break;
        case 'quick': await quickSort(); break;
        case 'heap': await heapSort(); break;
      }
    } catch (err) {
      if (err.message !== 'stop') console.error(err);
    } finally {
      pause.textContent = 'Pause';
      isPaused = false;
    }
  });

  // ===== UI hooks =====
  generate.addEventListener('click', generateArray);
  size.addEventListener('input', generateArray);

  // initial
  generateArray();
}); // DOMContentLoaded
