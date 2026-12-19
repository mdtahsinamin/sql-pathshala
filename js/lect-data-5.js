/* 🎓 লেকচারার প্রস্তুতি — অংশ ৫: tree ও BST, LRU cache, Bellman–Ford, degree ও degree sequence,
   sorting, searching, best/worst complexity, deadlock ও Banker's algorithm (আগের বিষয়গুলোতেই যোগ হয়) */
(function () {
  'use strict';
  const W = (m, q, b, a, x, o = {}) => ({ m, q, b, a, x, ...o });
  const V = (q, a, x, f) => ({ q, a, x, f });
  const of = id => window.LECT.find(s => s.id === id);
  const lab = (id, start, l) => { const q = of(id).written.find(x => x.q.startsWith(start)); if (!q) throw new Error('lab: ' + id + ' ' + start); q.lab = l; };

  // ═══════════ Tree, BST, LRU ═══════════
  of('ds').written.push(
    W(5, 'State the properties of a binary tree: maximum number of nodes at level L and in a tree of height h, and minimum height for n nodes. Prove that n₀ = n₂ + 1, where n₀ is the number of leaves and n₂ the number of nodes with two children.', 'Binary tree-র সূত্রগুলো লেখো, আর প্রমাণ করো: পাতা = দুই-সন্তানওয়ালা নোড + ১।',
      'The root is at level 0, and the height h is the number of edges on the longest path from the root to a leaf.',
      'নকআউট টুর্নামেন্ট ভাবো: দল = পাতা, ম্যাচ = দুই-সন্তানওয়ালা নোড। ৮ দলে ম্যাচ ৭টা, তাই পাতা সবসময় একটা বেশি।',
      { tb: [['Property', 'Formula', 'Example'], ['Maximum nodes at level L', '2^L', 'Level 3: 8'], ['Maximum nodes, height h', '2^(h+1) − 1', 'h = 3: 15'], ['Minimum nodes, height h', 'h + 1', 'h = 3: 4'], ['Minimum height, n nodes', '⌊log₂ n⌋', 'n = 100: 6'], ['Maximum height, n nodes', 'n − 1', 'n = 100: 99']],
        ls: ['Let n₁ be the number of nodes with one child. Then n = n₀ + n₁ + n₂.', 'A tree with n nodes has n − 1 edges.', 'Count the edges by their upper end: a node with one child gives 1, a node with two gives 2. So n − 1 = n₁ + 2n₂.', 'Subtract: 1 = n₀ − n₂, so n₀ = n₂ + 1. ∎'], end: 'Some books count the height in nodes instead of edges. State your convention at the start of the answer.' }),
    W(10, 'Write functions to insert, search, find the minimum and compute the height of a binary search tree. Give the best, average and worst case complexity of searching.', 'BST-তে insert, search, minimum, height লেখো; search-এর best, average, worst case দাও।',
      'Each operation walks down one path from the root, so it takes O(h), where h is the height. The minimum is the leftmost node. The height needs every node, so it is always O(n).',
      'প্রতি ধাপে এক পাশ বাদ। গাছ ঝোপালো হলে ধাপ কম; সাজানো সংখ্যা ঢোকালে গাছ লাঠির মতো লম্বা, তখন linked list-এর মতোই ধীর।',
      { lab: ['bst', '50 30 70 20 40 60 80'], prog: `#include <stdio.h>
#include <stdlib.h>
struct Node { int key; struct Node *left, *right; };

struct Node *insert(struct Node *root, int key) {
    if (root == NULL) {
        struct Node *n = (struct Node *)malloc(sizeof(struct Node));
        if (n == NULL) exit(1);
        n->key = key;
        n->left = n->right = NULL;
        return n;
    }
    if (key < root->key) root->left = insert(root->left, key);
    else if (key > root->key) root->right = insert(root->right, key);
    return root;                      /* equal keys are ignored */
}
int search(const struct Node *root, int key) {
    while (root != NULL && root->key != key)
        root = key < root->key ? root->left : root->right;
    return root != NULL;
}
int minimum(const struct Node *root) {
    while (root->left != NULL) root = root->left;
    return root->key;
}
int height(const struct Node *root) {
    if (root == NULL) return -1;
    int l = height(root->left), r = height(root->right);
    return 1 + (l > r ? l : r);
}
int main() {
    int a[] = {50, 30, 70, 20, 40, 60, 80};
    struct Node *bushy = NULL, *stick = NULL;
    for (int i = 0; i < 7; i++) bushy = insert(bushy, a[i]);
    for (int i = 1; i <= 7; i++) stick = insert(stick, i);
    printf("%d %d %d\\n", search(bushy, 60), search(bushy, 65), minimum(bushy));
    printf("heights %d and %d\\n", height(bushy), height(stick));
    return 0;
}`, out: '1 0 20\nheights 2 and 6',
        tb: [['Case', 'Search time', 'When'], ['Best', 'O(1)', 'The key is at the root'], ['Average', 'O(log n)', 'Keys inserted in random order'], ['Worst', 'O(n)', 'Keys inserted in sorted order']], end: 'An AVL or red-black tree keeps the height O(log n), so its worst case is O(log n) too.' }),
    W(10, 'Design an LRU cache in which both get and put take O(1) time.', 'LRU cache বানাও, get আর put দুটোই O(1)-এ।',
      'LRU removes the **least recently used** item when the cache is full. Use two structures together: a **hash map** finds an item in O(1), and a **doubly linked list** keeps the items in order of use. The front is the most recent; the back is the next to be removed.',
      'টেবিলে ৩টা বই রাখা যায়। যেটা পড়লে সেটা সবার ওপরে রাখো। নতুন বই এলে **সবচেয়ে নিচেরটা** সরাও। Hash map বলে দেয় কোন বই কোথায়, খুঁজতে হয় না।',
      { ls: ['get(key): if the key is not in the map, return −1. Otherwise move its node to the front and return the value.', 'put(key, value): if the key exists, update it and move it to the front.', 'If the key is new and the cache is full, remove the node at the back and delete its key from the map. Then add the new node at the front.'],
        prog: `#include <iostream>
#include <list>
#include <unordered_map>
#include <utility>
class LRUCache {
    std::size_t cap;
    std::list<std::pair<int, int>> items;   // front = most recent
    std::unordered_map<int, std::list<std::pair<int, int>>::iterator> where;
public:
    explicit LRUCache(std::size_t c) : cap(c) {}
    int get(int key) {
        auto it = where.find(key);
        if (it == where.end()) return -1;
        items.splice(items.begin(), items, it->second);   // move to front
        return it->second->second;
    }
    void put(int key, int value) {
        auto it = where.find(key);
        if (it != where.end()) {
            it->second->second = value;
            items.splice(items.begin(), items, it->second);
            return;
        }
        if (items.size() == cap) {          // full: drop the back
            where.erase(items.back().first);
            items.pop_back();
        }
        items.push_front({key, value});
        where[key] = items.begin();
    }
};
int main() {
    LRUCache c(2);
    c.put(1, 10);
    c.put(2, 20);
    std::cout << c.get(1) << ' ';   // 1 becomes the most recent
    c.put(3, 30);                   // removes 2
    std::cout << c.get(2) << ' ' << c.get(3) << ' ' << c.get(1) << '\\n';
}`, out: '10 -1 30 10', end: 'A singly linked list is not enough: to unlink a node in O(1) we need its previous node too. The space is O(capacity).' })
  );
  of('ds').viva.push(
    V('What are the three cases of deleting a node from a BST?', 'A leaf is simply removed. A node with one child is replaced by that child. A node with two children takes the key of its inorder successor, and then the successor is deleted.', 'দুই সন্তান থাকলে ডান ডালের সবচেয়ে ছোটজন সিংহাসনে বসে।', ['Could you use the inorder predecessor instead?', 'Yes. The largest key in the left subtree works equally well.']),
    V('What is the difference between the height and the depth of a node?', 'The depth is the number of edges from the root down to the node. The height is the number of edges on the longest path from the node down to a leaf. The height of the tree is the height of its root.', 'Depth = ওপর থেকে কত নিচে। Height = নিচ থেকে কত ওপরে।'),
    V('Where is LRU used in practice?', 'In page replacement, CPU caches, database buffer pools and web caches. It works because of temporal locality: something used recently is likely to be used again soon.', 'একটু আগে যা লেগেছে, আবার লাগার সম্ভাবনা বেশি।')
  );

  // ═══════════ Bellman–Ford ═══════════
  of('graph').written.push(
    W(10, "Explain the Bellman–Ford algorithm. Find the shortest distances from A in the directed graph A→B=4, A→C=5, B→D=3, C→B=−3, D→E=2, C→E=6. How does it detect a negative cycle?", 'Bellman–Ford বোঝাও, A থেকে সবার দূরত্ব বের করো। ঋণাত্মক চক্র কীভাবে ধরে?',
      'Set d[A] = 0 and all other distances to ∞. Then **relax every edge, and repeat this V − 1 times**: if d[u] + w(u, v) < d[v], set d[v] = d[u] + w(u, v). A shortest path has at most V − 1 edges, so V − 1 passes are enough.',
      'Dijkstra একবার "পাকা" বললে আর বদলায় না। Bellman–Ford কাউকে পাকা ধরে না, প্রতি দফায় সব রাস্তা আবার দেখে। ধীর, কিন্তু ছাড়ের (ঋণাত্মক) রাস্তাও ধরতে পারে।',
      { lab: ['bellman', ''],
        fig: { w: 420, h: 230, nodes: { A: [40, 115, 'A', 'cur', 'oval'], B: [165, 40, 'B', '', 'oval'], C: [165, 190, 'C', '', 'oval'], D: [300, 40, 'D', '', 'oval'], E: [300, 190, 'E', '', 'oval'] }, edges: [['A', 'B', '4', 'arrow'], ['A', 'C', '5', 'arrow good'], ['B', 'D', '3', 'arrow good'], ['C', 'B', '−3', 'arrow good'], ['D', 'E', '2', 'arrow good'], ['C', 'E', '6', 'arrow']] },
        figcap: { bn: 'সবুজ দাগগুলো সবচেয়ে ছোট পথ: A → C → B → D → E', en: 'The green edges are the shortest paths: A → C → B → D → E' },
        tb: [['After pass', 'A', 'B', 'C', 'D', 'E'], ['0', '0', '∞', '∞', '∞', '∞'], ['1', '0', '2', '5', '7', '9'], ['2', '0', '2', '5', '5', '7'], ['3 (no change)', '0', '2', '5', '5', '7']],
        prog: `#include <cstdio>
struct Edge { int u, v, w; };
int main() {
    const int V = 5, INF = 1000000000;
    Edge e[] = {{0,1,4}, {0,2,5}, {1,3,3}, {2,1,-3}, {3,4,2}, {2,4,6}};
    int d[V] = {0, INF, INF, INF, INF};
    bool changed = true;
    for (int pass = 1; pass < V && changed; pass++) {
        changed = false;
        for (const Edge &x : e)
            if (d[x.u] != INF && d[x.u] + x.w < d[x.v]) {
                d[x.v] = d[x.u] + x.w;
                changed = true;
            }
    }
    bool negative = false;
    for (const Edge &x : e)                 // one extra pass
        if (d[x.u] != INF && d[x.u] + x.w < d[x.v]) negative = true;
    for (int i = 0; i < V; i++) printf("%c=%d ", 'A' + i, d[i]);
    printf(negative ? "negative cycle\\n" : "no negative cycle\\n");
}`, out: 'A=0 B=2 C=5 D=5 E=7 no negative cycle',
        end: 'If an edge can still be relaxed after V − 1 passes, a **negative cycle** is reachable from the source, and no shortest path exists. **Time:** O(VE) in the worst case and O(E) in the best case, when the first pass already settles everything and the second changes nothing. Dijkstra would fix B = 4 here, which is wrong.' })
  );
  of('graph').viva.push(
    V('Why does Bellman–Ford need V − 1 passes?', 'A shortest path without a negative cycle visits each vertex at most once, so it has at most V − 1 edges. After pass k, every shortest path with at most k edges is correct.', '৫টা স্টেশনের রাস্তায় সর্বোচ্চ ৪টা লাইন।', ['Can it stop earlier?', 'Yes. If a complete pass changes nothing, the distances are final.']),
    V('Dijkstra or Bellman–Ford: how do you choose?', "If no weight is negative, use Dijkstra, because O((V + E) log V) is faster. If there are negative edges or you must detect a negative cycle, use Bellman–Ford, which takes O(VE).", 'ঋণাত্মক নেই → Dijkstra। আছে → Bellman–Ford।', ['Where is Bellman–Ford used in networks?', 'In distance-vector routing, such as RIP.'])
  );

  // ═══════════ Degree, handshaking lemma, degree sequence ═══════════
  of('dm').written.push(
    W(5, 'Define the degree of a vertex, and the in-degree and out-degree in a directed graph. Verify the handshaking lemma for the graph with edges AB, AC, BC, BD, CD, DE.', 'Degree, in-degree, out-degree কী? এই গ্রাফে handshaking lemma মিলিয়ে দেখাও।',
      'The **degree** of a vertex is the number of edges incident to it; a loop counts twice. In a directed graph, the **in-degree** is the number of edges coming in and the **out-degree** the number going out.',
      'শীর্ষ থেকে কয়টা দাগ বেরিয়েছে, সেটাই degree। সব যোগ করলে প্রতিটি দাগ দুবার গোনা হয়, দুই মাথা থেকে।',
      { lab: ['degree', ''], tb: [['Vertex', 'Incident edges', 'Degree'], ['A', 'AB, AC', '2'], ['B', 'AB, BC, BD', '3'], ['C', 'AC, BC, CD', '3'], ['D', 'BD, CD, DE', '3'], ['E', 'DE', '1'], ['Sum', '', '12 = 2 × 6']],
        end: 'There are 6 edges and the degrees add up to 12 = 2|E|, so the lemma holds. The vertices of odd degree are B, C, D and E: four, an even number, as expected. In a directed graph, the sum of the in-degrees = the sum of the out-degrees = |E|.' }),
    W(5, '(i) A graph has 21 edges, three vertices of degree 4 and all other vertices of degree 3. How many vertices does it have? (ii) Can 7 people each shake hands with exactly 3 others?', 'Handshaking lemma-র দুই অঙ্ক: কতটা শীর্ষ? ৭ জনের প্রত্যেকে ঠিক ৩ জনের সাথে হাত মেলাতে পারে?',
      'Use the handshaking lemma: the sum of the degrees is 2|E|.',
      'সূত্র একটাই: **যোগফল = ২ × দাগ**। যোগফল বিজোড় এলে সাথে সাথে "অসম্ভব" লিখে দাও।',
      { ls: ['(i) Let x vertices have degree 3. Then 3 × 4 + 3x = 2 × 21, so 12 + 3x = 42 and x = 10. The graph has 3 + 10 = **13 vertices**.', '(ii) Draw each person as a vertex and each handshake as an edge. The sum of the degrees would be 7 × 3 = 21, which is odd. But it must equal 2|E|, which is even. So it is **impossible**.'] }),
    W(10, 'What is a degree sequence? State the Havel–Hakimi theorem and use it to decide whether (4, 3, 3, 2, 2, 2) and (4, 4, 4, 2, 1, 1) are degree sequences of simple graphs.', 'Degree sequence কী? Havel–Hakimi দিয়ে দেখো কোনটা দিয়ে simple graph বানানো যায়।',
      'The **degree sequence** of a graph is the list of its vertex degrees, usually in decreasing order. A sequence is **graphical** if some simple graph has it. **Havel–Hakimi:** remove the first (largest) term d and subtract 1 from the next d terms. The original sequence is graphical if and only if the new one is.',
      'যার সবচেয়ে বেশি বন্ধু লাগবে, তাকে পরের সবচেয়ে মিশুকদের সাথে জুড়ে দাও, তারপর তাকে বাদ। শেষে সবার চাহিদা শূন্য হলে গ্রাফ সম্ভব।',
      { lab: ['havel', '4 4 4 2 1 1'], tb: [['Step', 'First sequence', 'Second sequence'], ['Start', '4, 3, 3, 2, 2, 2', '4, 4, 4, 2, 1, 1'], ['Remove 4', '2, 2, 1, 1, 2 → 2, 2, 2, 1, 1', '3, 3, 1, 0, 1 → 3, 3, 1, 1, 0'], ['Remove the next', '1, 1, 1, 1', '2, 0, 0, 0'], ['Remove the next', '0, 1, 1 → 1, 1, 0', '−1, −1, 0'], ['Remove the next', '0, 0', 'stop'], ['Result', 'All zeros: **graphical**', 'A negative term: **not graphical**']],
        end: 'An even sum is necessary but not sufficient: the second sequence adds up to 16, yet no simple graph has it. If the sum is odd, stop at once, because the handshaking lemma already rules it out.' })
  );
  of('dm').viva.push(
    V('Can every vertex of a simple graph have a different degree?', 'No, if it has at least two vertices. With n vertices the possible degrees are 0 to n − 1. Degree 0 and degree n − 1 cannot occur together, so only n − 1 values are available for n vertices, and two must be equal by the pigeonhole principle.', 'একজন সবার বন্ধু, আবার আরেকজনের কোনো বন্ধু নেই: দুটো একসাথে হয় না।'),
    V('What are isolated, pendant and regular?', 'An isolated vertex has degree 0. A pendant vertex has degree 1. A graph is k-regular if every vertex has degree k.', '০ = একা, ১ = ঝুলে আছে, সবার সমান = regular।', ['How many edges does a k-regular graph with n vertices have?', 'nk/2, by the handshaking lemma. So n and k cannot both be odd.']),
    V('Do two graphs with the same degree sequence have to be isomorphic?', 'No. A cycle of six vertices and two separate triangles both have the sequence (2, 2, 2, 2, 2, 2), but only the first is connected.', 'একই মার্কশিট মানেই একই মানুষ নয়।')
  );

  // ═══════════ Sorting, searching, complexity ═══════════
  of('algo').written.push(
    W(10, 'Compare the sorting algorithms by best, average and worst case time, extra space and stability. Which one would you choose in which situation?', 'সব sorting-এর best, average, worst case, বাড়তি জায়গা ও stability-র তুলনা দাও। কখন কোনটা?',
      'n is the number of elements, k the range of the keys and d the number of digits.',
      'মনে রাখার ছক: **B-S-I** (bubble, selection, insertion) = n²। **M-H-Q** (merge, heap, quick) = n log n, তবে quick-এর worst n²। Selection-এর best-ও n², এটাই প্রিয় ফাঁদ।',
      { lab: ['quick', ''], tb: [['Algorithm', 'Best', 'Average', 'Worst', 'Extra space', 'Stable'], ['Bubble (early stop)', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 'Yes'], ['Selection', 'O(n²)', 'O(n²)', 'O(n²)', 'O(1)', 'No'], ['Insertion', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 'Yes'], ['Merge', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(n)', 'Yes'], ['Quick', 'O(n log n)', 'O(n log n)', 'O(n²)', 'O(log n) average', 'No'], ['Heap', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(1)', 'No'], ['Counting', 'O(n + k)', 'O(n + k)', 'O(n + k)', 'O(n + k)', 'Yes'], ['Radix', 'O(d(n + k))', 'O(d(n + k))', 'O(d(n + k))', 'O(n + k)', 'Yes']],
        ls: ['Small or nearly sorted data: insertion sort.', 'General use in memory: quick sort with a random pivot.', 'A guaranteed O(n log n), stability, linked lists or external sorting: merge sort.', 'A guaranteed O(n log n) with O(1) extra space: heap sort.', 'Integers in a small range: counting sort.'] }),
    W(10, 'Write insertion sort and selection sort. Show the array 5, 2, 9, 1, 6, 3 after each pass and find the best and worst case number of comparisons.', 'Insertion sort ও selection sort লেখো, প্রতি দফার পরে array দেখাও, best ও worst তুলনা-সংখ্যা বের করো।',
      '**Insertion sort** takes the next element and inserts it into the sorted part on its left. **Selection sort** finds the smallest of the remaining elements and swaps it to the front.',
      'Insertion = হাতে তাস সাজানো। Selection = প্রতিবার সবচেয়ে খাটো ছাত্রটাকে খুঁজে লাইনের সামনে আনা।',
      { lab: ['insertion', ''], prog: `#include <stdio.h>
void print(const int a[], int n) {
    for (int i = 0; i < n; i++) printf("%d ", a[i]);
    printf("\\n");
}
void insertionSort(int a[], int n) {
    for (int i = 1; i < n; i++) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
        print(a, n);
    }
}
void selectionSort(int a[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int min = i;
        for (int j = i + 1; j < n; j++)
            if (a[j] < a[min]) min = j;
        int t = a[i];
        a[i] = a[min];
        a[min] = t;
        print(a, n);
    }
}
int main() {
    int a[] = {5, 2, 9, 1, 6, 3}, b[] = {5, 2, 9, 1, 6, 3};
    printf("Insertion\\n");
    insertionSort(a, 6);
    printf("Selection\\n");
    selectionSort(b, 6);
    return 0;
}`, out: 'Insertion\n2 5 9 1 6 3\n2 5 9 1 6 3\n1 2 5 9 6 3\n1 2 5 6 9 3\n1 2 3 5 6 9\nSelection\n1 2 9 5 6 3\n1 2 9 5 6 3\n1 2 3 5 6 9\n1 2 3 5 6 9\n1 2 3 5 6 9',
        tb: [['', 'Insertion sort', 'Selection sort'], ['Best case comparisons', 'n − 1 (already sorted)', 'n(n − 1)/2'], ['Worst case comparisons', 'n(n − 1)/2 (reverse order)', 'n(n − 1)/2'], ['Writes to the array', 'O(n²)', 'At most n − 1 swaps'], ['Stable', 'Yes', 'No']], end: 'Selection sort always scans the rest of the array, so its best case is also O(n²). It is useful only when writing to memory is expensive.' }),
    W(10, 'Write the merge sort algorithm, trace it on 5, 2, 9, 1, 6, 3 and derive its time complexity.', 'Merge sort লেখো, 5 2 9 1 6 3-এ চালিয়ে দেখাও, সময় বের করো।',
      '**Divide** the array into two halves, sort each half recursively, and **merge** the two sorted halves by repeatedly taking the smaller front element.',
      'দুই সাজানো খাতার বান্ডিল জোড়া দেওয়া: দুটোর ওপরের খাতা দেখো, ছোট রোলটা নাও।',
      { lab: ['merge', ''], prog: `#include <cstdio>
#include <vector>
void mergeSort(std::vector<int> &a, int lo, int hi) {
    if (lo >= hi) return;
    int mid = lo + (hi - lo) / 2;
    mergeSort(a, lo, mid);
    mergeSort(a, mid + 1, hi);
    std::vector<int> t;
    int i = lo, j = mid + 1;
    while (i <= mid && j <= hi)
        t.push_back(a[j] < a[i] ? a[j++] : a[i++]);   // ties go left: stable
    while (i <= mid) t.push_back(a[i++]);
    while (j <= hi) t.push_back(a[j++]);
    for (int k = lo; k <= hi; k++) a[k] = t[k - lo];
    for (int x : a) printf("%d ", x);
    printf("\\n");
}
int main() {
    std::vector<int> a = {5, 2, 9, 1, 6, 3};
    mergeSort(a, 0, 5);
}`, out: '2 5 9 1 6 3\n2 5 9 1 6 3\n2 5 9 1 6 3\n2 5 9 1 3 6\n1 2 3 5 6 9',
        end: 'T(n) = 2T(n/2) + O(n): there are about log₂ n levels, and merging costs O(n) on each level, so **T(n) = O(n log n)** in the best, average and worst case. It needs O(n) extra space.' }),
    W(5, 'Compare linear search and binary search. How many comparisons does each need in the best and worst case for n = 1000?', 'Linear আর binary search-এর তুলনা; n = 1000 হলে best ও worst case-এ কত তুলনা?',
      'Linear search checks the elements one by one. Binary search compares the key with the middle element of a sorted array and discards half of the range each time.',
      'Linear = পুরো তালিকা চোখ বুলানো। Binary = অভিধান মাঝখানে খোলা। ১০০০ → ৫০০ → ২৫০ … দশবারেই শেষ।',
      { lab: ['binary', ''], tb: [['', 'Linear search', 'Binary search'], ['Data must be sorted', 'No', 'Yes'], ['Needs random access', 'No, works on a linked list', 'Yes, works on an array'], ['Best case', 'O(1), the first element', 'O(1), the middle element'], ['Average case', 'O(n), (n + 1)/2 comparisons if found', 'O(log n)'], ['Worst case', 'O(n)', 'O(log n)'], ['Worst case, n = 1000', '1000', '⌊log₂ 1000⌋ + 1 = 10']], end: 'If the data is unsorted and is searched only once, linear search is better: sorting first would cost O(n log n). For many searches, sort once and then use binary search.' }),
    W(5, 'What are the best, average and worst case of an algorithm? Is the best case the same as Omega and the worst case the same as Big-O?', 'Best, average, worst case কী? Best case মানেই কি Ω, worst case মানেই কি O?',
      'For inputs of the same size n, the **best case** is the input that takes the least time, the **worst case** the one that takes the most, and the **average case** is the expected time over all inputs, usually assuming that they are equally likely.',
      'Case = **কোন ইনপুট** এলো (ভাগ্য ভালো, না খারাপ)। O, Ω, Θ = সেই সময়ের **সীমা কীভাবে লিখছি**। দুটো আলাদা জিনিস।',
      { tb: [['Linear search', 'Comparisons', 'Order'], ['Best: the key is first', '1', 'Θ(1)'], ['Average: the key is equally likely anywhere', '(1 + 2 + … + n)/n = (n + 1)/2', 'Θ(n)'], ['Worst: the key is last or missing', 'n', 'Θ(n)']], end: '**No.** A case chooses the input; O, Ω and Θ are bounds on a function. Each case can have its own O, Ω and Θ. For example, the worst case of insertion sort is Θ(n²), and that of merge sort is Θ(n log n). We usually design for the worst case because it is a guarantee.' }),
    W(10, 'Write the time complexity of the common operations on the main data structures and of the main graph algorithms.', 'প্রধান data structure আর graph algorithm-এর time complexity এক টেবিলে লেখো।',
      'V is the number of vertices, E the number of edges, and the graph is stored as an adjacency list unless stated otherwise.',
      'পরীক্ষার আগের রাতে শুধু এই টেবিলটা দেখো। সূত্র: সাজানো গাছ = log n, hash = ১, লাইন ধরে হাঁটা = n।',
      { tb: [['Structure or algorithm', 'Average or typical', 'Worst case'], ['Array: access by index', 'O(1)', 'O(1)'], ['Array: insert or delete in the middle', 'O(n)', 'O(n)'], ['Linked list: search', 'O(n)', 'O(n)'], ['Linked list: insert at the head', 'O(1)', 'O(1)'], ['Stack, queue: push, pop, enqueue, dequeue', 'O(1)', 'O(1)'], ['BST: search, insert, delete', 'O(log n)', 'O(n)'], ['AVL tree: search, insert, delete', 'O(log n)', 'O(log n)'], ['Hash table: search, insert, delete', 'O(1)', 'O(n)'], ['Binary heap: insert', 'O(1)', 'O(log n)'], ['Binary heap: remove the top', 'O(log n)', 'O(log n)'], ['Build a heap', 'O(n)', 'O(n)'], ['BFS, DFS, topological sort', 'O(V + E)', 'O(V + E)'], ['Dijkstra with a binary heap', 'O((V + E) log V)', 'O((V + E) log V)'], ['Bellman–Ford', 'O(VE)', 'O(VE)'], ['Floyd–Warshall', 'O(V³)', 'O(V³)'], ['Kruskal', 'O(E log E)', 'O(E log E)'], ['Prim with a binary heap', 'O(E log V)', 'O(E log V)']] })
  );
  of('algo').viva.push(
    V('What is the best case of bubble sort?', 'O(n), but only if the program stops when a pass makes no swap. Without that check it is O(n²) even for a sorted array.', '"Flag আছে কিনা" বললেই বোর্ড বুঝবে তুমি আসলেই জানো।'),
    V('Why is the best case of selection sort still O(n²)?', 'Because it must scan all the remaining elements to find the smallest, even if the array is already sorted. It always makes n(n − 1)/2 comparisons.', 'সে জানেই না যে সাজানো, তাই প্রতিবার পুরোটা দেখে।'),
    V('When does quick sort become O(n²), and how do you avoid it?', 'When the pivot is always the smallest or largest element, for example a sorted array with the last element as pivot. Choose a random pivot or the median of three.', 'একপাশে সবাই, অন্যপাশে কেউ নেই: ভাগ করে লাভ হলো না।', ['Then why is quick sort popular?', 'On average it is O(n log n) with small constants, sorts in place and uses the CPU cache well.']),
    V('Can binary search be used on a linked list?', 'It can, but it loses its advantage. Reaching the middle takes O(n), so the total work is O(n). A balanced BST or a skip list is used instead.', 'বইয়ের মাঝখান এক ঝটকায় খোলা যায়, ট্রেনের মাঝের বগিতে হেঁটে যেতে হয়।'),
    V('What is an in-place sort?', 'One that needs only a small amount of extra memory besides the input array. Bubble, selection, insertion and heap sort use O(1). Merge sort on an array is not in place, because it needs O(n).', 'বাড়তি টেবিল না নিয়ে একই টেবিলে সাজানো।')
  );

  // ═══════════ Deadlock ও Banker's algorithm ═══════════
  of('os').written.push(
    W(10, 'Distinguish between deadlock prevention, avoidance and detection. Draw a resource allocation graph that contains a deadlock and state what a cycle in the graph means.', 'Deadlock prevention, avoidance, detection-এর পার্থক্য; resource allocation graph এঁকে cycle-এর মানে বলো।',
      'In a **resource allocation graph**, an edge P → R means that the process P requests the resource R, and an edge R → P means that R is assigned to P. In the figure, P1 holds R1 and wants R2, while P2 holds R2 and wants R1.',
      'Prevention = আইন করে আটকানো। Avoidance = প্রতিবার হিসাব করে দেখা, এখন দিলে পরে বিপদ হবে কি না। Detection = জট লাগতে দাও, তারপর ছাড়াও।',
      { fig: { w: 380, h: 250, nodes: { R1: [190, 35, 'R1', 'key'], P1: [60, 125, 'P1', 'bad', 'oval'], P2: [320, 125, 'P2', 'bad', 'oval'], R2: [190, 215, 'R2', 'key'] }, edges: [['R1', 'P1', '', 'arrow good'], ['P1', 'R2', '', 'arrow bad'], ['R2', 'P2', '', 'arrow good'], ['P2', 'R1', '', 'arrow bad']] },
        figcap: { bn: 'সবুজ: দেওয়া আছে। লাল: চাইছে। R1 → P1 → R2 → P2 → R1, একটা চক্র', en: 'Green: assigned. Red: requested. R1 → P1 → R2 → P2 → R1 is a cycle' },
        tb: [['', 'Prevention', 'Avoidance', 'Detection and recovery'], ['Idea', 'Break one of the four conditions', 'Grant a request only if the state stays safe', 'Let it happen, find it, then fix it'], ['Example', 'Request resources in a fixed order', "Banker's algorithm", 'Look for a cycle; kill a process or take a resource back'], ['Needs in advance', 'A rule for all processes', 'The maximum need of each process', 'Nothing'], ['Cost', 'Low use of resources', 'A safety check for every request', 'The check and the lost work']],
        ls: ['No cycle: there is no deadlock.', 'A cycle, and every resource has one instance: there **is** a deadlock.', 'A cycle, and some resource has several instances: there **may** be a deadlock.'] }),
    W(10, "Explain the resource-request part of the Banker's algorithm. With Allocation, Max and Available = (3, 3, 2) as in the usual five-process example, can the request (1, 0, 2) by P1 be granted? After that, can (0, 2, 0) by P0 be granted?", "Banker's algorithm-এ অনুরোধ যাচাই: P1 (1, 0, 2) চাইলে দেওয়া যাবে? তারপর P0 (0, 2, 0) চাইলে?",
      'The system grants a request only if the new state would be **safe**, that is, if there is some order in which every process can still finish.',
      'ব্যাংক ম্যানেজার আগে কাগজে হিসাব করে: "একে দিলে বাকি টাকায় সবাইকে শেষ পর্যন্ত চালাতে পারব তো?" না পারলে টাকা থাকলেও দেয় না।',
      { lab: ['banker', '0 1 0 / 7 5 3, 2 0 0 / 3 2 2, 3 0 2 / 9 0 2, 2 1 1 / 2 2 2, 0 0 2 / 4 3 3, avail = 3 3 2, req = P1 1 0 2'],
        ls: ['If Request > Need, it is an error: the process asks for more than its declared maximum.', 'If Request > Available, the process waits.', 'Otherwise pretend to grant it: Available −= Request, Allocation += Request, Need −= Request.', 'Run the safety algorithm. If the state is safe, grant the request. If not, restore the old state and make the process wait.'],
        tb: [['Process', 'Allocation A B C', 'Max A B C', 'Need A B C'], ['P0', '0 1 0', '7 5 3', '7 4 3'], ['P1', '2 0 0', '3 2 2', '1 2 2'], ['P2', '3 0 2', '9 0 2', '6 0 0'], ['P3', '2 1 1', '2 2 2', '0 1 1'], ['P4', '0 0 2', '4 3 3', '4 3 1']],
        prog: `#include <cstdio>
const int P = 5, R = 3;
int alloc[P][R] = {{0,1,0},{2,0,0},{3,0,2},{2,1,1},{0,0,2}};
int need[P][R]  = {{7,4,3},{1,2,2},{6,0,0},{0,1,1},{4,3,1}};
int avail[R] = {3, 3, 2};

bool fits(const int a[], const int b[]) {
    for (int r = 0; r < R; r++) if (a[r] > b[r]) return false;
    return true;
}
bool safe() {
    int work[R], finished = 0, order[P];
    bool done[P] = {};
    for (int r = 0; r < R; r++) work[r] = avail[r];
    for (int pass = 0; pass < P; pass++)
        for (int p = 0; p < P; p++)
            if (!done[p] && fits(need[p], work)) {
                for (int r = 0; r < R; r++) work[r] += alloc[p][r];
                done[p] = true;
                order[finished++] = p;
            }
    if (finished < P) return false;
    for (int p : order) printf("P%d ", p);
    return true;
}
void request(int p, const int req[]) {
    printf("P%d: ", p);
    if (!fits(req, need[p])) { printf("error\\n"); return; }
    if (!fits(req, avail)) { printf("wait, not available\\n"); return; }
    for (int r = 0; r < R; r++) { avail[r] -= req[r]; alloc[p][r] += req[r]; need[p][r] -= req[r]; }
    if (safe()) { printf("granted\\n"); return; }
    for (int r = 0; r < R; r++) { avail[r] += req[r]; alloc[p][r] -= req[r]; need[p][r] += req[r]; }
    printf("unsafe, so it waits\\n");
}
int main() {
    int first[] = {1, 0, 2}, second[] = {0, 2, 0};
    request(1, first);
    request(0, second);
}`, out: 'P1: P1 P3 P4 P0 P2 granted\nP0: unsafe, so it waits',
        end: 'After the first request, Available = (2, 3, 0) and **<P1, P3, P4, P0, P2>** is a safe sequence, so it is **granted**. The second request would leave Available = (2, 1, 0), which cannot meet the Need of any process, so it is **refused for now**, although the resources are available. The safety check takes O(m·n²) for n processes and m resource types.' })
  );
  of('os').viva.push(
    V('Is an unsafe state the same as a deadlock?', 'No. Unsafe means that the system cannot guarantee that everyone will finish; a deadlock may or may not follow. Every deadlocked state is unsafe, but not every unsafe state is deadlocked.', 'কুয়াশায় জোরে গাড়ি চালানো unsafe; ধাক্কা লাগলে deadlock।'),
    V('How can circular wait be prevented?', 'Number all the resource types and require each process to request them in increasing order. Then a cycle cannot form.', 'সবাই একই দিকে হাঁটলে মুখোমুখি হয় না।', ['Which condition is hardest to remove?', 'Mutual exclusion, because some resources, such as a printer, cannot be shared.']),
    V("Why is the Banker's algorithm rarely used in real systems?", 'Processes seldom know their maximum need in advance, the number of processes keeps changing, and the check must run for every request.', 'কাগজে সুন্দর, বাস্তবে কেউ আগে থেকে জানে না কত লাগবে।', ['Then what do most systems do?', 'General-purpose systems mostly ignore the problem and leave it to the programmer. Databases detect a deadlock and roll back one transaction.']),
    V('How can the operating system implement LRU page replacement?', 'With a time stamp for each page or a stack of page numbers; both need hardware help and are expensive. Real systems approximate LRU with a reference bit, as in the clock (second-chance) algorithm.', 'কে কখন লেগেছে পুরোটা লেখা দামি, তাই "ইদানীং লেগেছে কি না" একটা দাগ রাখা হয়।')
  );

  // আগের প্রশ্নে নতুন ল্যাবের লিংক
  lab('os', 'What is a deadlock?', ['banker', '']);
  lab('dm', 'State and prove the handshaking lemma', ['degree', '']);
  lab('algo', 'Write the quick sort algorithm', ['quick', '7 2 9 4 1 5']);
  lab('algo', 'Write an iterative binary search', ['binary', '']);
  lab('code', 'Write a function that sorts an array with bubble sort', ['bubble', '']);
})();
