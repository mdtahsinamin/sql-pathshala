/* 🎓 লেকচারার প্রস্তুতি — অংশ ৭: সাম্প্রতিক প্রশ্নপত্র (BAUST 2025/2026, ব্যাংক IT, BPSC, BUET MSc) থেকে
   DS, graph, algorithm, C/Python code, OOP, discrete math, DLD, architecture। প্রশ্নের ভাষা ও উত্তর আমাদের।
   বাড়তি ঘর: py = Python প্রোগ্রাম; qs = [[শিরোনাম, SQL, ফল]] (setup = টেবিল বানানোর SQL) */
(function () {
  'use strict';
  const W = (m, q, b, a, x, o = {}) => ({ m, q, b, a, x, ...o });
  const V = (q, a, x, f, u) => ({ q, a, x, f, u });
  const L = window.LECT, of = id => L.find(s => s.id === id);
  const tag = (id, kind, start, u) => { const q = of(id)[kind].find(x => x.q.startsWith(start)); if (!q) throw new Error('tag: ' + id + ' ' + start); q.u = q.u ? q.u + ', ' + u : u; };
  const FLOW = (w, h, nodes, edges) => ({ w, h, nodes, edges: edges.map(([a, b, l, c]) => [a, b, l || '', c === undefined ? 'arrow' : c]) });

  // ═══════════ Data structure ═══════════
  of('ds').written.push(
    W(5, 'Insert 50, 30, 70, 20, 40, 60, 80, 35 in this order into an empty binary search tree. Draw the tree and write its inorder, preorder and postorder traversals.', 'এই ক্রমে BST বানাও, আঁকো, তিন traversal লেখো।',
      'Compare each key with the root: go left if it is smaller and right if it is larger, until an empty place is found. 35 goes left of 50, right of 30 and left of 40.',
      'Inorder সবসময় ছোট থেকে বড় সাজানো। তোমারটা সাজানো না হলে গাছ বা traversal কোথাও ভুল। এক সেকেন্ডের পরীক্ষা।',
      { u: 'Bank AP 2026, BUET MSc 2026', lab: ['bst', '50 30 70 20 40 60 80 35'],
        fig: { w: 520, h: 245, nodes: { a: [260, 28, '50', 'cur', 'oval'], b: [140, 90, '30', '', 'oval'], c: [380, 90, '70', '', 'oval'], d: [70, 152, '20', '', 'oval'], e: [210, 152, '40', '', 'oval'], f: [320, 152, '60', '', 'oval'], g: [440, 152, '80', '', 'oval'], h: [150, 214, '35', 'good', 'oval'] }, edges: [['a', 'b'], ['a', 'c'], ['b', 'd'], ['b', 'e'], ['c', 'f'], ['c', 'g'], ['e', 'h']] },
        ls: ['Inorder (left, root, right): 20 30 35 40 50 60 70 80', 'Preorder (root, left, right): 50 30 20 40 35 70 60 80', 'Postorder (left, right, root): 20 35 40 30 60 80 70 50'] }),
    W(5, 'A binary tree has the inorder traversal D B E A F C and the postorder traversal D E B F C A. Construct the tree, give its preorder traversal and name the root and the leaves.', 'Inorder আর postorder থেকে গাছ বানাও, preorder লেখো।',
      'The **last** key of the postorder is the root. Its place in the inorder separates the left subtree from the right subtree. Repeat for each part.',
      'Preorder দিলে root **প্রথমে**, postorder দিলে root **শেষে**। বাকি নিয়ম একই: inorder-এ root-এর বাঁয়ে যা, সেটা বাঁ পাশ।',
      { u: 'BUET MSc 2026',
        fig: { w: 420, h: 185, nodes: { A: [210, 28, 'A', 'cur', 'oval'], B: [110, 90, 'B', '', 'oval'], C: [310, 90, 'C', '', 'oval'], D: [55, 152, 'D', 'good', 'oval'], E: [165, 152, 'E', 'good', 'oval'], F: [255, 152, 'F', 'good', 'oval'] }, edges: [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'F']] },
        ls: ['The root is A. Left part: D B E. Right part: F C.', 'Left: the postorder is D E B, so B is its root with children D and E.', 'Right: the postorder is F C, so C is its root. F comes before C in the inorder, so F is the left child.', 'Preorder: A B D E C F.', 'Root: A. Leaves: D, E, F.'] }),
    W(5, 'What is heap sort? Build a max-heap from 44, 30, 50, 22, 60, 55, 70, 55 and show each swap.', 'Heap sort কী? এই সংখ্যাগুলো দিয়ে max-heap বানাও, প্রতিটি অদলবদল দেখাও।',
      '**Heap sort** builds a max-heap, then repeatedly swaps the root with the last element, shrinks the heap by one and repairs it. It takes O(n log n) in every case and O(1) extra space. The heap is built by sifting down from the last parent, index n/2 − 1 = 3, back to the root.',
      'শেষ parent থেকে শুরু, পাতা থেকে নয়। পাতার কোনো সন্তান নেই, তাই সে এমনিতেই heap।',
      { u: 'BPSC 2025', tb: [['Index', 'Value and children', 'Action', 'Array'], ['3', '22; 55', 'Swap 22 and 55', '44 30 50 55 60 55 70 22'], ['2', '50; 55, 70', 'Swap 50 and 70', '44 30 70 55 60 55 50 22'], ['1', '30; 55, 60', 'Swap 30 and 60', '44 60 70 55 30 55 50 22'], ['0', '44; 60, 70', 'Swap 44 and 70, then 44 and 55', '70 60 55 55 30 44 50 22']],
        prog: `#include <cstdio>
#include <utility>
void siftDown(int a[], int n, int i) {
    while (2 * i + 1 < n) {
        int c = 2 * i + 1;
        if (c + 1 < n && a[c + 1] > a[c]) c++;
        if (a[i] >= a[c]) return;
        std::swap(a[i], a[c]);
        i = c;
    }
}
int main() {
    int a[] = {44, 30, 50, 22, 60, 55, 70, 55}, n = 8;
    for (int i = n / 2 - 1; i >= 0; i--) siftDown(a, n, i);
    for (int x : a) printf("%d ", x);
    printf("\\n");
    for (int end = n - 1; end > 0; end--) {
        std::swap(a[0], a[end]);
        siftDown(a, end, 0);
    }
    for (int x : a) printf("%d ", x);
    printf("\\n");
}`, out: '70 60 55 55 30 44 50 22\n22 30 44 50 55 55 60 70' })
  );
  of('ds').viva.push(
    V('What is a hash table, and what are its advantages?', 'It stores key–value pairs in an array. A hash function turns the key into an index. Search, insert and delete take O(1) on average, which suits symbol tables, caches and database hash joins. The worst case is O(n), and the keys are not kept in order.', 'কোট রাখার কাউন্টার: টোকেন নম্বর দেখেই সোজা হ্যাঙ্গারে।', ['What is a collision?', 'Two keys getting the same index. It is handled by chaining or by open addressing.'], 'BPSC 2025')
  );

  // ═══════════ Graph ═══════════
  of('graph').written.push(
    W(5, "Apply Kruskal's algorithm to the graph with edges 1–2 = 410, 1–3 = 600, 1–4 = 612, 2–3 = 2985, 2–4 = 1421, 3–4 = 310, 3–5 = 200 and 4–5 = 400. Find the cost of the minimum spanning tree.", 'Kruskal দিয়ে MST-এর খরচ বের করো।',
      'Sort the edges by weight and take each one unless it makes a cycle. Stop after V − 1 = 4 edges. The cost is 200 + 310 + 410 + 600 = **1520**.',
      'পাঁচ শহর, চার রাস্তা। সস্তা থেকে নাও, চক্র হলে বাদ। চারটা হয়ে গেলে থেমে যাও, বাকিগুলো দেখতেই হবে না।',
      { u: 'BPSC 2025', fig: { w: 520, h: 210, nodes: { 1: [60, 45, '1', '', 'oval'], 2: [60, 165, '2', '', 'oval'], 3: [280, 45, '3', '', 'oval'], 4: [280, 165, '4', '', 'oval'], 5: [460, 105, '5', '', 'oval'] }, edges: [['1', '2', '410', 'good'], ['1', '3', '600', 'good'], ['3', '4', '310', 'good'], ['3', '5', '200', 'good'], ['4', '5', '400', ''], ['2', '4', '1421', '']] },
        figcap: { bn: 'সবুজগুলো MST (1–4 ও 2–3 আঁকা হয়নি, ওগুলো বাদ পড়ে)', en: 'Green edges form the MST (1–4 and 2–3 are rejected and not drawn)' },
        tb: [['Edge', 'Weight', 'Decision'], ['3–5', '200', 'Take'], ['3–4', '310', 'Take'], ['4–5', '400', 'Reject: cycle 3–4–5'], ['1–2', '410', 'Take'], ['1–3', '600', 'Take: 4 edges, stop']] }),
    W(10, 'A directed graph has the edges 5→2 = 1000, 5→3 = 500, 5→6 = 200, 6→4 = 300, 4→3 = 300, 3→2 = 1200, 2→1 = 100 and 4→1 = 1200. Find the shortest path from node 5 to every node and list the nodes in descending order of distance.', 'Node 5 থেকে সবার সবচেয়ে ছোট পথ বের করো, বড় থেকে ছোট ক্রমে লেখো।',
      'All weights are positive, so **Dijkstra\'s algorithm** is used. At each step the unfinished node with the smallest distance is fixed and its outgoing edges are relaxed.',
      'সরাসরি রাস্তা সবসময় ছোট নয়, কিন্তু এখানে 5→2 সরাসরিটাই ছোট (1000), কারণ 5→3→2 = 1700। প্রতিবার **দুটো পথের যোগফল** লিখে তুলনা দেখাও, নম্বর সেখানেই।',
      { u: 'BAUST 2025', tb: [['Fixed node', '1', '2', '3', '4', '6'], ['5 (0)', '∞', '1000', '500', '∞', '200'], ['6 (200)', '∞', '1000', '500', '500', '200'], ['3 (500)', '∞', '1000', '500', '500', '200'], ['4 (500)', '1700', '1000', '500', '500', '200'], ['2 (1000)', '1100', '1000', '500', '500', '200'], ['1 (1100)', '1100', '1000', '500', '500', '200']],
        ls: ['Node 1: 1100, path 5 → 2 → 1', 'Node 2: 1000, path 5 → 2', 'Node 3: 500, path 5 → 3', 'Node 4: 500, path 5 → 6 → 4', 'Node 6: 200, path 5 → 6'], end: 'This list is already in descending order of distance. The complexity is O((V + E) log V) with a binary heap.' })
  );
  tag('graph', 'viva', 'Dijkstra or Bellman', 'BUET MSc 2026');

  // ═══════════ Algorithm ═══════════
  of('algo').written.push(
    W(10, 'Solve the 0/1 knapsack problem by branch and bound: weights 2, 3, 4, 5, values 40, 50, 65, 85, capacity 8.', 'Branch and bound দিয়ে 0/1 knapsack করো: ওজন 2, 3, 4, 5; দাম 40, 50, 65, 85; ধারণক্ষমতা 8।',
      'Sort the items by value/weight: item 1 (20), item 4 (17), item 2 (16.67), item 3 (16.25). Each node decides to take or leave the next item. Its **upper bound** is its value plus the best **fractional** filling of the space left. A node is pruned if its bound is not better than the best solution found so far.',
      'Bound মানে "এই ডাল থেকে **সবচেয়ে ভালো হলেও** কত পাব"। হাতে যা আছে তার চেয়ে কম হলে ডালটা কেটে ফেলো, ভেতরে না ঢুকেই। মনে রাখার কথা মূল প্রশ্নে ধারণক্ষমতা মনে করে লেখা ছিল না; এখানে 8 ধরা হয়েছে। পরীক্ষায় যেটা দেবে সেটা বসাও।',
      { u: 'BAUST 2025', tb: [['Node', 'Weight', 'Value', 'Upper bound', 'Result'], ['Root', '0', '0', '40 + 85 + 1 × 16.67 = 141.67', 'Branch'], ['Take 1, take 4', '7', '125', '141.67', 'Branch; nothing more fits, best = 125'], ['Take 1, leave 4, take 2', '5', '90', '90 + 3 × 16.25 = 138.75', 'Branch; item 3 does not fit'], ['Take 1, leave 4, leave 2', '2', '40', '40 + 65 = 105', 'Prune: 105 < 125'], ['Leave 1, take 4, take 2', '8', '135', '135', 'Best = 135'], ['Leave 1, leave 4', '0', '0', '50 + 65 = 115', 'Prune: 115 < 135']],
        prog: `#include <algorithm>
#include <iostream>
#include <vector>
struct Item { int id, w, v; };
std::vector<Item> it = {{1, 2, 40}, {2, 3, 50}, {3, 4, 65}, {4, 5, 85}};
const int W = 8;
int best = 0, bestSet = 0;

double bound(int i, int w, int v) {              // fractional filling
    double b = v;
    for (; i < (int)it.size() && w < W; i++) {
        int take = std::min(it[i].w, W - w);
        b += (double)it[i].v * take / it[i].w;
        w += take;
    }
    return b;
}
void solve(int i, int w, int v, int chosen) {
    if (v > best) { best = v; bestSet = chosen; }
    if (i == (int)it.size() || bound(i, w, v) <= best) return;   // prune
    if (w + it[i].w <= W) solve(i + 1, w + it[i].w, v + it[i].v, chosen | 1 << it[i].id);
    solve(i + 1, w, v, chosen);
}
int main() {
    std::sort(it.begin(), it.end(), [](const Item &a, const Item &b) { return a.v * b.w > b.v * a.w; });
    solve(0, 0, 0, 0);
    std::cout << "Best value " << best << ", items";
    for (int id = 1; id <= 4; id++) if (bestSet >> id & 1) std::cout << ' ' << id;
    std::cout << '\\n';
}`, out: 'Best value 135, items 2 4', end: 'The greedy choice (items 1 and 4) gives only 125. The worst case is still O(2ⁿ), but pruning usually removes most of the tree.' }),
    W(5, 'Sort 50, 75, 81, 99, 77, 12 with counting sort. State its complexity and when it should not be used.', 'Counting sort দিয়ে সাজাও। সময় কত? কখন ব্যবহার করবে না?',
      'Counting sort does not compare keys. It counts how many times each key occurs, adds the counts up to get positions, and places each key directly. Here the smallest key is 12 and the largest is 99, so the count array has 99 − 12 + 1 = 88 cells.',
      'কে কত নম্বর পেয়েছে তার ঘর কাটা খাতা: 50-এর ঘরে দাগ, 75-এর ঘরে দাগ। শেষে ঘরগুলো বাঁ থেকে ডানে পড়ো। ছয়টা সংখ্যার জন্য 88 ঘর, তাই এখানে আসলে অপচয়; এটা বললে পরীক্ষক খুশি।',
      { u: 'BAUST 2025', tb: [['Key', '12', '50', '75', '77', '81', '99'], ['Count', '1', '1', '1', '1', '1', '1'], ['Running total = position', '1', '2', '3', '4', '5', '6']],
        prog: `#include <stdio.h>
#define MAX 100
int main(void) {
    int a[] = {50, 75, 81, 99, 77, 12}, n = 6, out[6], count[MAX] = {0};
    for (int i = 0; i < n; i++) count[a[i]]++;
    for (int k = 1; k < MAX; k++) count[k] += count[k - 1];
    for (int i = n - 1; i >= 0; i--) out[--count[a[i]]] = a[i];   /* backwards: stable */
    for (int i = 0; i < n; i++) printf("%d ", out[i]);
    printf("\\n");
    return 0;
}`, out: '12 50 75 77 81 99', end: 'Time O(n + k) and space O(n + k), where k is the range of the keys. It is stable. Do not use it when k is much larger than n, or for real numbers.' }),
    W(5, 'Trace one partition step of quick sort on 7, 3, 12, 9, 1, 6, 5 with 5 as the pivot. Show the array after every swap.', 'Pivot 5 ধরে quick sort-এর এক দফা partition-এর প্রতিটি ধাপ লেখো।',
      'In the Lomuto partition the last element is the pivot. `i` marks the end of the part that is smaller than the pivot. Whenever `a[j] < pivot`, `i` moves one step and `a[i]` is swapped with `a[j]`. At the end the pivot goes to position i + 1.',
      'i হলো "ছোটদের দলের শেষ সদস্য"। ছোট কাউকে পেলেই দলের পরের চেয়ারে বসাও। শেষে pivot গিয়ে দলের ঠিক পরে বসে।',
      { u: 'BAUST 2025', lab: ['quick', '7 3 12 9 1 6 5'], tb: [['j', 'a[j]', 'a[j] < 5?', 'Array after the step'], ['0', '7', 'No', '7 3 12 9 1 6 5'], ['1', '3', 'Yes, swap with 7', '3 7 12 9 1 6 5'], ['2', '12', 'No', '3 7 12 9 1 6 5'], ['3', '9', 'No', '3 7 12 9 1 6 5'], ['4', '1', 'Yes, swap with 7', '3 1 12 9 7 6 5'], ['5', '6', 'No', '3 1 12 9 7 6 5'], ['end', '5', 'Pivot swaps with 12', '3 1 5 9 7 6 12']],
        prog: `#include <stdio.h>
void show(const int a[], int n) {
    for (int i = 0; i < n; i++) printf("%d ", a[i]);
    printf("\\n");
}
void swap(int *x, int *y) { int t = *x; *x = *y; *y = t; }
int partition(int a[], int lo, int hi) {
    int pivot = a[hi], i = lo - 1;
    for (int j = lo; j < hi; j++)
        if (a[j] < pivot) { swap(&a[++i], &a[j]); show(a, hi + 1); }
    swap(&a[i + 1], &a[hi]);
    return i + 1;
}
int main(void) {
    int a[] = {7, 3, 12, 9, 1, 6, 5};
    int p = partition(a, 0, 6);
    show(a, 7);
    printf("pivot index %d\\n", p);
    return 0;
}`, out: '3 7 12 9 1 6 5\n3 1 12 9 7 6 5\n3 1 5 9 7 6 12\npivot index 2', end: '5 is now in its final place. Quick sort continues on {3, 1} and on {9, 7, 6, 12}.' }),
    W(5, 'A quick sort always divides the array in the ratio 1 : 9. Write its recurrence and find its time complexity. Is it O(n log n) or O(n²)?', 'প্রতিবার 1 : 9 ভাগ হলে quick sort-এর recurrence ও সময় কত?',
      '`T(n) = T(n/10) + T(9n/10) + cn`. The complexity is **Θ(n log n)**, not O(n²).',
      'ভাগ অসমান হলেও **অনুপাত ধ্রুব**, তাই গাছের উচ্চতা log n-ই থাকে, শুধু ধ্রুবকটা বড় হয়। n² হয় তখনই, যখন প্রতিবার মাত্র একটা-দুটো উপাদান আলাদা হয়।',
      { u: 'BUET MSc 2026', ls: ['In the recursion tree every full level costs cn, because n/10 + 9n/10 = n. Lower levels cost at most cn.', 'The shortest path ends after log₁₀ n levels: each step divides n by 10.', 'The longest path ends when (9/10)ʰ n = 1, so h = log n / log(10/9) ≈ 6.6 log₂ n.', 'The cost is at least cn log₁₀ n and at most cn(h + 1). Both are Θ(n log n).'], end: 'Any split with a constant ratio gives Θ(n log n). The worst case O(n²) needs T(n) = T(n − 1) + cn.' }),
    W(10, 'What does it mean for an algorithm to be correct? Write recursive and iterative algorithms for the factorial, prove the iterative one correct and compare them.', 'Algorithm correctness কী? Factorial দুইভাবে লেখো, প্রমাণ করো, তুলনা করো।',
      'An algorithm is **correct** if, for every valid input, it stops and gives the required output. **Partial correctness** means that the answer is right whenever it stops; **total correctness** adds that it always stops. Recursion is proved by induction, a loop by a **loop invariant**.',
      'তিন প্রশ্নের উত্তর দাও: শুরুতে ঠিক? প্রতি পাকে ঠিক থাকে? থামার সময় ঠিক উত্তর দেয়? এটাই invariant।',
      { u: 'BAUST 2026', prog: `#include <stdio.h>
unsigned long long factRec(int n) {
    return n <= 1 ? 1ULL : n * factRec(n - 1);
}
unsigned long long factIter(int n) {
    unsigned long long f = 1;
    for (int i = 2; i <= n; i++) f *= i;      /* invariant: f = (i - 1)! */
    return f;
}
int main(void) {
    printf("%d %d\\n", (int)factRec(5), (int)factIter(5));
    return 0;
}`, out: '120 120',
        ls: ['Invariant: before each test of the loop, f = (i − 1)!.', 'Start: i = 2 and f = 1 = 1!. True.', 'Step: if f = (i − 1)!, then after f = f × i and i = i + 1 the statement is true again.', 'End: the loop stops with i = n + 1, so f = n!. It always stops, because i grows by one each time.'],
        tb: [['', 'Recursive', 'Iterative'], ['Recurrence / loop', 'T(n) = T(n − 1) + c', 'n − 1 multiplications'], ['Time', 'O(n)', 'O(n)'], ['Extra space', 'O(n) stack frames', 'O(1)'], ['Example n = 5', '5 calls', '4 multiplications']], end: '21! does not fit in 64 bits, so larger values need big integers.' })
  );
  tag('algo', 'written', 'Write the merge sort algorithm', 'BAUST 2025');
  of('algo').viva.push(
    V('Derive the worst case of merge sort by iteration.', 'T(n) = 2T(n/2) + cn = 4T(n/4) + 2cn = 8T(n/8) + 3cn. After k steps it is 2ᵏT(n/2ᵏ) + kcn. With n = 2ᵏ, k = log₂ n, so T(n) = nT(1) + cn log₂ n = Θ(n log n).', 'তিনবার খুলে প্যাটার্ন ধরো: প্রতি ধাপে একটা করে cn বাড়ে। মোট ধাপ log₂ n।', null, 'BAUST 2025'),
    V('What is a parameterised algorithm, and how does it help reuse?', 'In programming, it is an algorithm whose changing parts are passed in as parameters, such as the array, its size and the comparison rule. One tested function then serves many cases, as qsort does with its comparison function. In complexity theory, the term means measuring time by a second parameter k as well as n, for example O(2ᵏ · n) for vertex cover.', 'রেসিপিতে "চিনি ২ চামচ" না লিখে "চিনি = n চামচ"।', null, 'BUET MSc 2026')
  );

  // ═══════════ হাতে লেখা কোড: C ও Python ═══════════
  of('code').map.push('Python default arguments');
  of('code').written.push(
    W(5, 'Write a program that reads an integer and prints it again and again, removing the first digit each time: 1234, 234, 34, 4.', '1234 দিলে 1234, 234, 34, 4 ছাপাও।',
      'Treat the number as a string. Line i prints the string starting from character i, so no arithmetic is needed and leading zeros such as 1034 → 034 are kept.',
      'C-তে `s + i` মানে "i ঘর পর থেকে বাকি লেখা"। ভেতরের লুপই লাগে না।',
      { u: 'BPSC 2025', prog: `#include <stdio.h>
int main(void) {
    char s[32] = "1234";                  /* scanf("%31s", s); in the exam */
    for (int i = 0; s[i] != '\\0'; i++)
        printf("%s\\n", s + i);
    return 0;
}`, out: '1234\n234\n34\n4', end: 'Time O(d²) for d digits, because d + (d − 1) + … + 1 characters are printed.' }),
    W(5, 'Write a C function `void changeAndReversedString(char *s)` that changes the case of every letter and reverses the string in place.', 'বড় হাতের অক্ষর ছোট, ছোট হাতের বড় করে স্ট্রিংটা একই জায়গায় উল্টাও।',
      'Two steps in one function: flip the case of each letter with `isupper` and `tolower`/`toupper`, then swap characters from both ends until the two indices meet.',
      'আগে case, পরে উল্টানো: আলাদা দুই লুপে লিখলে মাঝের অক্ষরটা বাদ পড়ার ভুল হয় না (বিজোড় দৈর্ঘ্যে মাঝেরটা কেউ বদলায় না, কিন্তু case তো বদলাতে হবে)।',
      { u: 'BAUST 2026', prog: `#include <ctype.h>
#include <stdio.h>
#include <string.h>
void changeAndReversedString(char *s) {
    int n = (int)strlen(s);
    for (int i = 0; i < n; i++) {
        unsigned char c = (unsigned char)s[i];
        s[i] = (char)(isupper(c) ? tolower(c) : toupper(c));   /* digits stay the same */
    }
    for (int i = 0, j = n - 1; i < j; i++, j--) {
        char t = s[i]; s[i] = s[j]; s[j] = t;
    }
}
int main(void) {
    char s[] = "Hello CSE 2026";           /* an array, not a string literal */
    changeAndReversedString(s);
    printf("%s\\n", s);
    return 0;
}`, out: '6202 esc OLLEh', end: 'Time O(n), extra space O(1). Passing a literal such as `"Hello"` would be undefined behaviour, because literals must not be modified.' }),
    W(5, 'Write a program that decides whether an array of integers is in ascending order, in descending order or unordered.', 'অ্যারে ছোট থেকে বড়, বড় থেকে ছোট, নাকি এলোমেলো: বের করো।',
      'Compare every pair of neighbours once. If no pair goes down, the array is ascending; if no pair goes up, it is descending; otherwise it is unordered.',
      'দুটো পতাকা তুলে শুরু করো: "ওঠে" আর "নামে"। একবার নামলেই প্রথমটা নামাও, একবার উঠলেই দ্বিতীয়টা।',
      { u: 'BUET MSc 2026', prog: `#include <stdio.h>
const char *order(const int a[], int n) {
    int asc = 1, desc = 1;
    for (int i = 1; i < n; i++) {
        if (a[i] < a[i - 1]) asc = 0;
        if (a[i] > a[i - 1]) desc = 0;
    }
    if (asc && desc) return "All equal";
    return asc ? "Ascending" : desc ? "Descending" : "Unordered";
}
int main(void) {
    int a[] = {-3, -2, -1, 0, 1, 2}, b[] = {2, 1, 0, -1, -2, -3}, c[] = {2, 1, -3, 0, -2, -1};
    printf("%s\\n%s\\n%s\\n", order(a, 6), order(b, 6), order(c, 6));
    return 0;
}`, out: 'Ascending\nDescending\nUnordered', end: 'Time O(n), space O(1).' }),
    W(5, 'Find the output of this program. Explain the effect of the semicolon after the for loop and the bitwise results.', 'আউটপুট কী? for-এর শেষের সেমিকোলন কী করে?',
      'The semicolon after `for (...)` is an **empty body**. The loop runs five times doing nothing, and `printf` runs once after it, when i is already 6. Then 5 = 101 and 3 = 011, so 5 & 3 = 001 = 1 and 5 | 3 = 111 = 7.',
      'সেমিকোলনটা লুপকে ওখানেই শেষ করে দেয়। তাই 12345 নয়, শুধু **6**। লুপ থামে যখন শর্ত মিথ্যা হয়, মানে i = 6।',
      { u: 'BUET MSc 2026', code: `#include <stdio.h>
int main(void) {
    int i, x = 5, y = 3;
    for (i = 1; i <= 5; i++);
    printf("%d\\n", i);
    printf("%d %d\\n", x & y, x | y);
    x = 1; y = 0;
    printf("%d %d\\n", x | y, x & y);
    return 0;
}`, out: '6\n1 7\n1 0' }),
    W(5, 'Find the output of this Python program. Explain default arguments and the problem with a mutable default value.', 'Python-এর default argument কীভাবে কাজ করে? তালিকা default দিলে কী বিপদ?',
      'A default value is used when the caller does not give that argument. It is created **once**, when `def` runs, and not on every call. So the list in `b=[]` is shared by all calls that use the default, and 1 is still there in the second call.',
      'সবাই একই ডিফল্ট ঝুড়ি ব্যবহার করছে। প্রথমজনের আপেল দ্বিতীয়জন এসে দেখতে পায়। তৃতীয়জন নিজের ঝুড়ি এনেছে, তাই তারটা খালি ছিল।',
      { u: 'BUET MSc 2026', py: `def add(a, b=[]):
    b.append(a)
    return b

print(add(1))
print(add(2))
print(add(3, []))

def calculate(a, b=10):
    a = a + b
    return a

print(calculate(5), calculate(5, 20))

def fun(*args):                 # any number of arguments
    print(100 if args else 80)

fun()
fun(4)
fun(4, 5)
fun(4, 5, 80)`, out: '[1]\n[1, 2]\n[3]\n15 25\n80\n100\n100\n100', end: 'The usual correction is `def add(a, b=None):` followed by `if b is None: b = []`.' })
  );

  // ═══════════ OOP ═══════════
  of('oop').written.push(
    W(5, 'What is a friend function? Add a friend function isneg() to the class myclass that returns true if its private member num is negative.', 'Friend function কী? isneg() যোগ করো।',
      'A **friend function** is not a member of the class, but the class allows it to use its private and protected members. It is declared inside the class with `friend`, defined outside without `::`, and called like an ordinary function, without an object before it.',
      'বাড়ির লোক নয়, কিন্তু চাবি দেওয়া বন্ধু। চাবিটা বাড়ির মালিক (ক্লাস) নিজে দেয়, বন্ধু চেয়ে নিতে পারে না।',
      { u: 'BPSC 2025', prog: `#include <iostream>
class myclass {
    int num;
public:
    myclass(int i) { num = i; }
    friend bool isneg(const myclass &ob);
};
bool isneg(const myclass &ob) { return ob.num < 0; }   // no myclass::

int main() {
    myclass a(-5), b(10);
    std::cout << std::boolalpha << isneg(a) << ' ' << isneg(b) << '\\n';
}`, out: 'true false', end: 'Friendship is not mutual, not inherited and not transitive. A common use is `operator<<` for output.' }),
    W(10, 'A ride-sharing application has cars, motorbikes and CNG auto-rickshaws, each with its own way of calculating the fare. Design it with object-oriented principles and draw the class diagram.', 'গাড়ি, মোটরবাইক, CNG-র ভাড়ার নিয়ম আলাদা। OOP দিয়ে নকশা করো, class diagram আঁকো।',
      'Put what is common in an abstract class `Vehicle` with a pure virtual function `fare(km)`. Each vehicle type inherits from it and overrides `fare`. `Ride` keeps a pointer to a `Vehicle` and never asks which type it is.',
      'মূল কথা: `if (type == "car") … else if …` **লিখবে না**। নতুন বাহন এলে নতুন ক্লাস যোগ হবে, পুরোনো কোডে হাত পড়বে না। এটাই open–closed নীতি।',
      { u: 'Bank AP 2026', fig: FLOW(640, 235, { R: [90, 45, 'Ride\n- km\n+ bill()', ''], V: [370, 45, 'Vehicle (abstract)\n- plate\n+ fare(km) = 0', 'cur'], C: [170, 185, 'Car\n+ fare(km)', 'good'], M: [370, 185, 'Motorbike\n+ fare(km)', 'good'], G: [560, 185, 'CNG\n+ fare(km)', 'good'] }, [['R', 'V', 'uses'], ['C', 'V'], ['M', 'V', 'is a'], ['G', 'V']]),
        figcap: { bn: 'খাতায় উত্তরাধিকারের তিরের মাথা ফাঁকা ত্রিভুজ হবে', en: 'On paper, draw inheritance with a hollow triangle at the parent' },
        ls: ['Abstraction: `Vehicle` shows what every vehicle can do, not how.', 'Encapsulation: the plate and the rates are private.', 'Inheritance: each type reuses the common part.', 'Polymorphism: `v.fare(km)` runs the right version at run time.'],
        prog: `#include <iostream>
#include <memory>
#include <string>
#include <utility>
#include <vector>
class Vehicle {
    std::string plate;
public:
    explicit Vehicle(std::string p) : plate(std::move(p)) {}
    virtual ~Vehicle() = default;
    virtual std::string type() const = 0;
    virtual double fare(double km) const = 0;
};
class Car : public Vehicle {
public:
    using Vehicle::Vehicle;
    std::string type() const override { return "Car"; }
    double fare(double km) const override { return 80 + 30 * km; }
};
class Motorbike : public Vehicle {
public:
    using Vehicle::Vehicle;
    std::string type() const override { return "Motorbike"; }
    double fare(double km) const override { return 25 + 12 * km; }
};
class CNG : public Vehicle {
public:
    using Vehicle::Vehicle;
    std::string type() const override { return "CNG"; }
    double fare(double km) const override { return km <= 2 ? 40 : 40 + 12 * (km - 2); }
};
int main() {
    std::vector<std::unique_ptr<Vehicle>> v;
    v.push_back(std::make_unique<Car>("DHA-11"));
    v.push_back(std::make_unique<Motorbike>("DHA-22"));
    v.push_back(std::make_unique<CNG>("DHA-33"));
    for (const auto &x : v) std::cout << x->type() << ' ' << x->fare(10) << '\\n';
}`, out: 'Car 380\nMotorbike 145\nCNG 136', end: 'The rates are invented for the example.' })
  );
  tag('oop', 'written', 'Distinguish between function overloading', 'BUET MSc 2026');
  of('oop').viva.push(
    V('What is compile-time polymorphism?', 'The compiler chooses which function to call from the number and types of the arguments. In C++ it is achieved by function overloading, operator overloading and templates. For example, area(5) and area(5, 3) can be two functions with one name.', 'একই নাম, কিন্তু কাকে ডাকা হচ্ছে তা রান করার আগেই ঠিক।', ['How is it different from run-time polymorphism?', 'Run-time polymorphism uses virtual functions, and the choice depends on the actual object when the program runs.'], 'BUET MSc 2026')
  );

  // ═══════════ Discrete math ও probability ═══════════
  of('dm').written.push(
    W(5, 'Let X = {a, b, c, d, e} and Y = {1, 2, 3, 4}. Decide whether each relation is a function from X to Y and give the domain and range: (i) {(a,1), (b,2), (c,2), (d,3), (e,1)} (ii) {(a,1), (b,2), (c,3), (d,4)} (iii) {(a,1), (a,2), (b,3), (c,4), (d,1), (e,2)}.', 'কোনগুলো X থেকে Y-এ function? Domain ও range লেখো।',
      'A relation is a function from X to Y if **every** element of X is paired with **exactly one** element of Y. Two elements of X may share an image, and some elements of Y may be unused.',
      'প্রতিটি ছাত্রের (X) ঠিক একটা রোল (Y) চাই। কেউ রোল ছাড়া থাকলে না, কারও দুই রোল থাকলেও না। একটা রোল দুজনে ভাগ করলে আপত্তি নেই।',
      { u: 'BAUST 2025', tb: [['Relation', 'Function?', 'Reason', 'Domain', 'Range'], ['(i)', 'Yes', 'Each of a–e appears exactly once', '{a, b, c, d, e}', '{1, 2, 3}'], ['(ii)', 'No', 'e has no image', '–', '–'], ['(iii)', 'No', 'a has two images, 1 and 2', '–', '–']], end: 'The relations here are examples. Function (i) is not one-to-one, since b and c share 2, and not onto, since 4 is unused. No function from X to Y can be one-to-one, because |X| = 5 > |Y| = 4 (pigeonhole).' }),
    W(5, 'In a survey of 500 people, 180 smoke, 90 have lung cancer, and 54 both smoke and have lung cancer. Find P(lung cancer | smoker). Are the two events independent?', '৫০০ জনে ১৮০ জন ধূমপায়ী, ৯০ জনের ক্যান্সার, ৫৪ জনের দুটোই। শর্তাধীন সম্ভাবনা কত?',
      'P(C | S) = P(C ∩ S) / P(S) = (54/500) / (180/500) = 54/180 = **0.30**.',
      '"ধূমপায়ী হলে" মানে দুনিয়াটা ছোট হয়ে গেল: এখন মোট ৫০০ নয়, **১৮০**। তার মধ্যে ৫৪।',
      { u: 'BUET MSc 2026', tb: [['', 'Cancer', 'No cancer', 'Total'], ['Smoker', '54', '126', '180'], ['Non-smoker', '36', '284', '320'], ['Total', '90', '410', '500']], ls: ['P(C) = 90/500 = 0.18, which is not equal to P(C | S) = 0.30. The events are **not independent**.', 'P(C | not S) = 36/320 = 0.1125.', 'In this sample smokers have 0.30/0.1125 ≈ 2.67 times the rate of non-smokers. A survey shows an association; by itself it does not prove a cause.'] })
  );

  // ═══════════ DLD ═══════════
  of('dld').map.push('Gray code, flip-flop conversion');
  of('dld').written.push(
    W(5, 'Convert decimal 9 and 11 to binary and to Gray code. Write the binary-to-Gray table for 0 to 11 and explain why neighbouring Gray codes differ in only one bit.', '9 ও 11-কে binary ও Gray code-এ লেখো; 0–11 টেবিল; এক বিটের পার্থক্য কেন?',
      'Keep the first bit, then XOR each bit with the one on its left: `G = B ⊕ (B >> 1)`. 9 = 1001 → **1101**, and 11 = 1011 → **1110**.',
      'প্রথম বিট নামিয়ে দাও, তারপর পাশাপাশি দুই বিট মেলাও: আলাদা হলে 1, একই হলে 0।',
      { u: 'BUET MSc 2026', tb: [['Decimal', 'Binary', 'Gray', 'Decimal', 'Binary', 'Gray'], ['0', '0000', '0000', '6', '0110', '0101'], ['1', '0001', '0001', '7', '0111', '0100'], ['2', '0010', '0011', '8', '1000', '1100'], ['3', '0011', '0010', '9', '1001', '1101'], ['4', '0100', '0110', '10', '1010', '1111'], ['5', '0101', '0111', '11', '1011', '1110']], end: 'In binary, going from 7 (0111) to 8 (1000) changes four bits. If they do not change at the same moment, a sensor may read a wrong value in between. With a change of one bit, the reading is either the old or the new value. That is why Gray code is used in rotary encoders and on K-map edges.' }),
    W(5, 'Build a T flip-flop from a JK flip-flop. Give the truth table, the input equations and the operation for T = 0 and T = 1.', 'JK flip-flop দিয়ে T flip-flop বানাও।',
      'Connect J and K together and call the common input T: **J = K = T**. Then Q(next) = JQ′ + K′Q = TQ′ + T′Q = T ⊕ Q.',
      'JK-র চারটা অবস্থার দুটোই শুধু দরকার: 00 (যেমন আছে) আর 11 (উল্টে যাও)। তাই দুই তার জোড়া দিলেই হলো।',
      { u: 'BUET MSc 2026', tb: [['T', 'Q', 'Q(next)', 'J', 'K'], ['0', '0', '0', '0', '0'], ['0', '1', '1', '0', '0'], ['1', '0', '1', '1', '1'], ['1', '1', '0', '1', '1']],
        fig: FLOW(520, 170, { T: [45, 80, 'T', 'good'], J: [180, 40, 'J'], K: [180, 120, 'K'], F: [330, 80, 'JK flip-flop\n(clock)', 'cur'], Q: [470, 80, 'Q', 'key'] }, [['T', 'J'], ['T', 'K'], ['J', 'F'], ['K', 'F'], ['F', 'Q']]),
        ls: ['T = 0: J = K = 0, so the output holds its value.', 'T = 1: J = K = 1, so the output toggles at each active clock edge. The output frequency is half the clock frequency, which is the basis of counters.'], end: 'From the excitation table, J = T with K a don\'t-care when Q = 0, and K = T with J a don\'t-care when Q = 1. So J = K = T is the simplest choice.' }),
    W(5, 'A circuit has a 3-bit input ABC. Its output D is 1 when the number of 1s in the input is odd. Write the truth table and the Boolean expression.', 'ইনপুটে 1-এর সংখ্যা বিজোড় হলে D = 1। Truth table আর সমীকরণ লেখো।',
      'D = Σm(1, 2, 4, 7) = A′B′C + A′BC′ + AB′C′ + ABC = **A ⊕ B ⊕ C**. On a K-map the 1s form a chessboard, so no two can be grouped.',
      'XOR মানেই "বিজোড় হলে 1"। এটাই even parity generator, আর full adder-এর Sum-ও ঠিক এটাই।',
      { u: 'BUET MSc 2026', tb: [['A', 'B', 'C', 'Number of 1s', 'D'], ['0', '0', '0', '0', '0'], ['0', '0', '1', '1', '1'], ['0', '1', '0', '1', '1'], ['0', '1', '1', '2', '0'], ['1', '0', '0', '1', '1'], ['1', '0', '1', '2', '0'], ['1', '1', '0', '2', '0'], ['1', '1', '1', '3', '1']], end: 'The circuit is two XOR gates in series. If a timing diagram is given, divide it at every change of A, B or C and make D high wherever an odd number of inputs is high.' }),
    W(5, 'In a circuit T1 = AB, T2 = A + B, T3 = BC, T4 = BC, F1 = T1 + T3 and F2 = T2 · T4. Derive F1 and F2 and check them with K-maps.', 'গেটের আউটপুট ধরে ধরে F1, F2 বের করো, K-map দিয়ে মেলাও।',
      'F1 = **AB + BC** and F2 = (A + B)BC = ABC + BC = **BC**.',
      'প্রতিটি গেটের মুখে তার সমীকরণ লিখতে লিখতে ডানে যাও। F2-তে ABC আগে থেকেই BC-র ভেতরে আছে, তাই উধাও (absorption)।',
      { u: 'BPSC 2025', tb: [['A \\ BC', '00', '01', '11', '10'], ['F1: A = 0', '0', '0', '1', '0'], ['F1: A = 1', '0', '0', '1', '1'], ['F2: A = 0', '0', '0', '1', '0'], ['F2: A = 1', '0', '0', '1', '0']], ls: ['F1 has minterms 3, 6, 7. The pair (3, 7) gives BC and the pair (6, 7) gives AB, so F1 = AB + BC.', 'F2 has minterms 3 and 7. One pair gives BC.', 'F1 can also be written as B(A + C), which needs one OR gate and one AND gate.'] })
  );
  tag('dld', 'written', 'Compare the ECL, TTL', 'BPSC 2025');
  of('dld').viva.push(
    V("Represent −25 in 8 bits using two's complement.", '+25 = 0001 1001. Invert the bits: 1110 0110. Add 1: 1110 0111. Check: −128 + 64 + 32 + 4 + 2 + 1 = −25.', 'শেষে যোগ করে মেলাও: প্রথম বিটের মান −128, বাকিগুলো ধনাত্মক।', null, 'BPSC 2025')
  );

  // ═══════════ Architecture ═══════════
  of('arch').map.push('DLX pipeline, RAID, reliability');
  of('arch').written.push(
    W(5, 'What does computer architecture describe? Explain the five stages of the DLX pipeline.', 'Computer architecture-এর বৈশিষ্ট্য কী কী? DLX pipeline-এর পাঁচ ধাপ লেখো।',
      'Computer architecture describes a computer as the programmer sees it and how it is built to meet goals of cost, speed and power. Its characteristics are the instruction set, the word length and data types, the registers, the addressing modes, the memory hierarchy, the input/output method, and the degree of parallelism.',
      'DLX হলো পড়ানোর জন্য বানানো সহজ RISC প্রসেসর (Hennessy ও Patterson)। ধাপ মনে রাখো: **আনো, বোঝো, করো, মেমোরি, লেখো**।',
      { u: 'BAUST 2026', tb: [['Stage', 'Name', 'Work'], ['IF', 'Instruction fetch', 'Read the instruction at PC, then PC = PC + 4'], ['ID', 'Decode and register fetch', 'Decode it and read the source registers'], ['EX', 'Execute', 'ALU operation, or calculate an address'], ['MEM', 'Memory access', 'Load or store data; complete a branch'], ['WB', 'Write back', 'Write the result into the destination register']], end: 'Each stage takes one clock cycle, so n instructions need n + 4 cycles if there are no stalls. Forwarding reduces data hazards, but a load followed at once by a use still needs one stall.' }),
    W(5, 'What is a 32-bit microprocessor? Explain its main characteristics.', '32-bit microprocessor কী? বৈশিষ্ট্যগুলো লেখো।',
      'A processor whose registers, ALU and normal integer size are **32 bits**, so it handles 4 bytes in one operation. Examples are the Intel 80386 and 80486 and the ARM Cortex-M series.',
      '32-bit মানে রেজিস্টারের মাপ। তাই এক প্রোগ্রাম সরাসরি সর্বোচ্চ 2³² = **4 GB** ঠিকানা ধরতে পারে।',
      { u: 'BUET MSc 2026', ls: ['32-bit general registers and ALU (EAX, EBX and others in the 80386).', '32-bit addresses: 2³² bytes = 4 GB of address space.', 'Usually a 32-bit data bus, although some have a narrower one (the 80386SX has 16 bits).', 'Protected mode with paging and virtual memory, so that programs are isolated (80386 and later).', 'Pipelining, with a cache on the chip from the 80486.', 'Integer range −2³¹ to 2³¹ − 1; larger numbers need several instructions.'] }),
    W(5, 'A RAID 5 array has five drives of 4 TB. Find the usable capacity and explain why it is not 20 TB. Compare the common RAID levels.', 'পাঁচটা 4 TB ড্রাইভের RAID 5-এ কত জায়গা পাবে, কেন 20 TB নয়?',
      'Usable capacity = (n − 1) × size = 4 × 4 TB = **16 TB**. The space of one drive holds **parity**, spread over all the drives. If one drive fails, its data is rebuilt by XOR of the others.',
      'চার বন্ধুর নোটের "যোগফল" পঞ্চম খাতায়। একজনের নোট হারালে যোগফল থেকে বাকিগুলো বিয়োগ করলেই ফিরে পাবে। দুজনেরটা হারালে আর পারবে না।',
      { u: 'Bangladesh Bank AME', tb: [['Level', 'Method', 'Usable space with n drives', 'Failures it survives'], ['RAID 0', 'Striping', 'n', 'None'], ['RAID 1', 'Mirroring (2 drives)', '1', '1'], ['RAID 5', 'Striping + parity', 'n − 1', '1'], ['RAID 6', 'Striping + double parity', 'n − 2', '2'], ['RAID 10', 'Mirrors, then stripes', 'n/2', '1 in each mirror']], end: 'RAID is not a backup. It does not protect against deletion, ransomware or fire.' }),
    W(5, 'Distinguish between preventive and corrective maintenance in a data centre. Three components in series each have reliability 0.95. What is the reliability of the system?', 'Preventive ও corrective maintenance-এর পার্থক্য? সিরিজে তিনটি অংশ, প্রতিটি 0.95 হলে মোট কত?',
      'In a series system every part must work: R = 0.95 × 0.95 × 0.95 = 0.95³ ≈ **0.857**, or 85.7%. The system is less reliable than its weakest part.',
      'চেইনের প্রতিটা কড়া ঠিক থাকতে হবে। সমান্তরালে হলে উল্টো: সবগুলো একসাথে নষ্ট হলে তবেই বন্ধ।',
      { u: 'Bangladesh Bank AME', tb: [['', 'Preventive', 'Corrective'], ['When', 'Before a failure, on a schedule', 'After a failure'], ['Aim', 'Avoid the failure', 'Restore the service'], ['Cost', 'Small and planned', 'Often large, with downtime'], ['Data-centre example', 'Testing UPS batteries and cleaning filters every three months', 'Replacing a power supply that has burnt out']], end: 'Two such power supplies in parallel give 1 − (1 − 0.95)² = 0.9975. Redundancy is how a critical system gets above the limit of a series system.' })
  );
  tag('arch', 'viva', 'What is the difference between a microprocessor and a microc', 'BUET MSc 2026');
  of('arch').viva.push(
    V('A cache has a 90% hit rate and a 5 ns access time. Main memory needs 80 ns more on a miss. What is the average access time?', 'AMAT = hit time + miss rate × miss penalty = 5 + 0.1 × 80 = 13 ns.', 'প্রতিবারই ৫ লাগে; দশবারে একবার বাড়তি ৮০, মানে গড়ে আরও ৮।', null, 'Bank AP 2026'),
    V('RAM is upgraded from 8 to 16 GB and the SSD from 256 to 512 GB. What does each upgrade improve?', 'More RAM lets more programs run at the same time without swapping. A bigger SSD stores more files and programs permanently.', 'RAM = পড়ার টেবিল, SSD = আলমারি।', null, 'Bangladesh Bank 2026'),
    V('How much space does a file of one million ASCII characters need?', 'Normally one byte for each character, so 1,000,000 bytes, about 977 KiB or 0.95 MiB. ASCII itself uses 7 bits, so packed data would need 875,000 bytes, but files store whole bytes.', 'এক অক্ষর এক বাইট: দশ লাখ অক্ষর, প্রায় ১ MB।', null, 'BAUST 2026')
  );
})();
