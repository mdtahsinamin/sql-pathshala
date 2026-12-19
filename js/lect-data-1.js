/* 🎓 বিশ্ববিদ্যালয়ের CSE লেকচারার প্রস্তুতি — অংশ ১: Data Structure, Graph, Algorithm
   টপিক বাছাই: BCS লিখিত সিলেবাস (Computer Science, post related) ও BUET CSE কোর্স সিলেবাস। প্রশ্নগুলো নিজেদের লেখা, কোনো প্রশ্নপত্রের হুবহু নয়।
   W = লিখিত: { m: নম্বর, q: প্রশ্ন (English), b: বাংলায়, a: খাতায় লেখার উত্তর, tb: টেবিল, ls: ধাপ, code: প্রশ্নের কোড, prog: উত্তরের প্রোগ্রাম, out: তার আউটপুট, x: সহজ বাংলা, lab: ল্যাবের লিংক }
   V = ভাইভা:  { q, a, x, f: [পরের প্রশ্ন, উত্তর] }।   prog/code-এর আউটপুট tests/lecturer-code.js দিয়ে g++-এ যাচাই করা। */
(function () {
  'use strict';
  const W = (m, q, b, a, x, o = {}) => ({ m, q, b, a, x, ...o });
  const V = (q, a, x, f) => ({ q, a, x, f });
  window.LECT = window.LECT || [];
  window.LECT.push(
  { id: 'ds', icon: '🧱', title: { bn: 'Data Structure', en: 'Data Structures' },
    map: ['Array, sparse matrix', 'Stack, queue, Polish notation', 'Linked list', 'Binary tree, BST, AVL', 'Heap', 'Hashing'],
    written: [
      W(5, 'Compare arrays and linked lists with respect to access, insertion, deletion and memory use. When would you prefer each?', 'Array আর linked list-এর তুলনা করো। কখন কোনটা নেবে?',
        'An array stores elements in contiguous memory, while a linked list stores them in nodes that are connected by pointers.',
        'Array হলো সিনেমা হলের সারি: সিট নম্বর জানলেই সোজা সেখানে। Linked list হলো গুপ্তধনের চিরকুট: প্রতিটি চিরকুটে পরেরটার ঠিকানা।',
        { tb: [['Operation', 'Array', 'Linked list'], ['Access the i-th element', 'O(1)', 'O(n)'], ['Insert or delete at the front', 'O(n), elements shift', 'O(1)'], ['Insert after a known node', 'O(n)', 'O(1)'], ['Memory', 'No extra per element; fixed or resized in bulk', 'One pointer (or two) per node; grows one node at a time'], ['Cache behaviour', 'Good, data is contiguous', 'Poor, nodes are scattered']], end: 'Prefer an array for random access and iteration; prefer a linked list when insertions and deletions at known positions dominate.' }),
      W(5, 'Convert the infix expression A + (B * C - (D / E ^ F) * G) * H into postfix using a stack. State the rules you use.', 'Stack দিয়ে infix থেকে postfix করো, নিয়মসহ।',
        'Postfix: `A B C * D E F ^ / G * - H * +`',
        'অপারেটররা stack-এ অপেক্ষা করে। নতুন অপারেটর এলে, তার চেয়ে বেশি বা সমান জোরের যারা ওপরে আছে তারা আগে বেরোয়। ব্যতিক্রম `^`: সমান হলেও বেরোয় না, কারণ সে ডান দিক থেকে চলে।',
        { ls: ['Scan left to right. Send every operand straight to the output.', 'Push "(" onto the stack. On ")", pop to the output until "(" is found, and discard both brackets.', 'For an operator, first pop every operator of higher precedence, or of equal precedence if it is left-associative. Then push the new one.', 'At the end, pop everything left in the stack.'],
          prog: `#include <iostream>
#include <stack>
using namespace std;
int prec(char c) { return c == '^' ? 3 : (c == '*' || c == '/') ? 2 : (c == '+' || c == '-') ? 1 : 0; }
int main() {
    string in = "A+(B*C-(D/E^F)*G)*H", out;
    stack<char> st;
    for (char c : in) {
        if (isalpha(c)) out += c;
        else if (c == '(') st.push(c);
        else if (c == ')') {
            while (st.top() != '(') { out += st.top(); st.pop(); }
            st.pop();
        } else {
            while (!st.empty() && (prec(st.top()) > prec(c) || (prec(st.top()) == prec(c) && c != '^'))) { out += st.top(); st.pop(); }
            st.push(c);
        }
    }
    while (!st.empty()) { out += st.top(); st.pop(); }
    cout << out << endl;
}`, out: 'ABC*DEF^/G*-H*+' }),
      W(5, 'The preorder traversal of a binary tree is A B D E C F and the inorder traversal is D B E A F C. Construct the tree and give its postorder traversal.', 'Preorder আর inorder থেকে গাছ বানিয়ে postorder লেখো।',
        'A is the root because preorder visits the root first. In the inorder sequence, {D B E} lies left of A and {F C} lies right. Repeating this: B is the root of {D, E}, and C is the root with F as its left child. **Postorder: D E B F C A.**',
        'Preorder-এর প্রথমজন সবসময় মূল। Inorder-এ তার বাঁয়ে যারা তারা বাঁ ডাল, ডানে যারা তারা ডান ডাল। একই কাজ ছোট ডালে আবার।',
        { prog: `#include <iostream>
using namespace std;
string pre = "ABDECF", in = "DBEAFC";
int p = 0;
void post(int l, int r) {
    if (l > r) return;
    char root = pre[p++];
    int m = in.find(root);
    post(l, m - 1);
    post(m + 1, r);
    cout << root << ' ';
}
int main() { post(0, in.size() - 1); cout << endl; }`, out: 'D E B F C A' }),
      W(10, 'Explain insertion and deletion in a binary search tree. Insert 50, 30, 70, 20, 40, 60, 80 and then delete 50.', 'BST-তে insert ও delete বোঝাও, উদাহরণসহ।',
        'In a BST every key in the left subtree is smaller than the node and every key in the right subtree is larger. **Insertion** follows this rule from the root down to an empty place. **Deletion** has three cases:',
        'মুছতে গেলে তিন অবস্থা: সন্তান নেই (সোজা ফেলো), একজন আছে (তাকে তুলে আনো), দুজন আছে (ডান দিকের সবচেয়ে ছোটজনকে এনে বসাও)। সেই ছোটজনই **inorder successor**।',
        { ls: ['Leaf node: remove it.', 'One child: link the parent directly to that child.', 'Two children: replace the key by its inorder successor (the smallest key in the right subtree), then delete that successor, which has at most one child.'], end: 'Here 50 has two children, so it is replaced by its inorder successor 60. The inorder traversal becomes 20 30 40 60 70 80. Each operation takes O(h) time: O(log n) if the tree is balanced, O(n) in the worst case.', lab: ['bst', '50 30 70 20 40 60 80 -50'] }),
      W(10, 'What is an AVL tree? Explain the four rotations and show the tree after inserting 10, 20, 30, 40, 50, 25.', 'AVL tree কী? চারটি rotation বোঝাও, ধাপে ধাপে দেখাও।',
        'An AVL tree is a BST in which, for every node, the heights of the left and right subtrees differ by at most 1. The **balance factor** is height(left) − height(right) and must be −1, 0 or +1.',
        'দাঁড়িপাল্লার মতো: একদিকে দুই তলা বেশি হলেই ঘুরিয়ে সোজা করো। বাইরের দিকে ভারী (LL, RR) হলে **এক** ঘোরা, ভেতরের দিকে (LR, RL) হলে **দুই** ঘোরা।',
        { tb: [['Case', 'Where the new key went', 'Fix'], ['LL', 'Left child, left subtree', 'One right rotation'], ['RR', 'Right child, right subtree', 'One left rotation'], ['LR', 'Left child, right subtree', 'Left rotation on the child, then right rotation'], ['RL', 'Right child, left subtree', 'Right rotation on the child, then left rotation']], end: 'Inserting 30 causes RR at 10, inserting 50 causes RR at 30, and inserting 25 causes RL at 20. The final tree has root 30, left child 20 (children 10 and 25) and right child 40 (right child 50). Search, insertion and deletion are all O(log n).', lab: ['avl', '10 20 30 40 50 25'] }),
      W(10, 'What is a binary heap? Build a max-heap from 4, 10, 3, 5, 1 and explain heap sort. Show that building a heap takes O(n).', 'Heap কী? Max-heap বানাও, heap sort বোঝাও, আর build O(n) কেন দেখাও।',
        'A max-heap is a **complete** binary tree in which every parent is greater than or equal to its children. It is stored in an array: the children of index i are 2i+1 and 2i+2. Heapifying from the last parent up to the root gives **10 5 3 4 1**.',
        'বেশিরভাগ নোড নিচের দিকে, আর তাদের নামতে হয় খুব কম। অর্ধেক পাতা ০ ধাপ, এক-চতুর্থাংশ ১ ধাপ… যোগফল n-এর বেশি বাড়ে না, n log n হয় না।',
        { ls: ['Build a max-heap from the array.', 'Swap the root (the maximum) with the last element and reduce the heap size by one.', 'Heapify the new root, and repeat until one element is left.'], end: 'Build cost: at most ⌈n / 2^(h+1)⌉ nodes have height h, and each costs O(h). The total is O(n · Σ h/2^h) = O(2n) = **O(n)**. Heap sort then performs n extractions of O(log n) each, so it runs in O(n log n) time and O(1) extra space. It is not stable.', lab: ['heap', '4 10 3 5 1'],
          prog: `#include <cstdio>
#include <utility>
void heapify(int a[], int n, int i) {
    int big = i, l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && a[l] > a[big]) big = l;
    if (r < n && a[r] > a[big]) big = r;
    if (big != i) { std::swap(a[i], a[big]); heapify(a, n, big); }
}
int main() {
    int a[] = {4, 10, 3, 5, 1}, n = 5;
    for (int i = n / 2 - 1; i >= 0; i--) heapify(a, n, i);
    for (int x : a) printf("%d ", x);
    printf("\\n");
    for (int i = n - 1; i > 0; i--) { std::swap(a[0], a[i]); heapify(a, i, 0); }
    for (int x : a) printf("%d ", x);
    printf("\\n");
}`, out: '10 5 3 4 1\n1 3 4 5 10' }),
      W(10, 'What is hashing? Insert 18, 41, 22, 44, 59, 32, 31, 73 into a table of size 13 using h(k) = k mod 13 and linear probing. Compare the collision-resolution methods.', 'Hashing কী? Linear probing দিয়ে বসাও, collision সামলানোর পদ্ধতির তুলনা করো।',
        'Hashing maps a key to a table index with a hash function, giving O(1) average search. A **collision** occurs when two keys map to the same index. Linear probing then tries the next slots one by one. Final positions: **41→2, 18→5, 44→6, 59→7, 32→8, 22→9, 31→10, 73→11**.',
        'পার্কিং-এ নিজের জায়গায় গাড়ি থাকলে পরেরটা দেখো, সেটাই linear probing। সমস্যা: গাড়ি এক জায়গায় জটলা পাকায় (**primary clustering**)।',
        { tb: [['Method', 'Idea', 'Drawback'], ['Separate chaining', 'Each slot holds a linked list', 'Extra memory for pointers'], ['Linear probing', 'Try h+1, h+2, …', 'Primary clustering'], ['Quadratic probing', 'Try h+1², h+2², …', 'Secondary clustering; may miss free slots'], ['Double hashing', 'Step size comes from a second hash function', 'Two hash computations']], end: 'The **load factor** α = n/m controls performance. In open addressing α can never exceed 1, and tables are usually resized at about 0.7.',
          prog: `#include <cstdio>
int main() {
    int key[] = {18, 41, 22, 44, 59, 32, 31, 73}, t[13];
    for (int &x : t) x = -1;
    for (int k : key) {
        int i = k % 13;
        while (t[i] != -1) i = (i + 1) % 13;
        t[i] = k;
    }
    for (int i = 0; i < 13; i++) if (t[i] != -1) printf("%d:%d ", i, t[i]);
    printf("\\n");
}`, out: '2:41 5:18 6:44 7:59 8:32 9:22 10:31 11:73' }),
      W(5, 'Why is a circular queue better than a linear queue? Write enqueue and dequeue for a circular queue and state the full and empty conditions.', 'Circular queue কেন ভালো? enqueue, dequeue লেখো; full আর empty কখন?',
        'In a linear array queue, the slots freed at the front cannot be used again, so the queue may report "full" while space is free. A circular queue wraps the indexes with the modulo operator and reuses them. **Empty:** front == rear. **Full:** (rear + 1) % N == front. One slot is left unused to tell the two apart.',
        'গোল টেবিলে বসা: শেষ চেয়ারের পরেই আবার প্রথম চেয়ার। `% N` সেই গোল ঘোরাটা করে।',
        { prog: `#include <cstdio>
const int N = 4;
int q[N], front = 0, rear = 0;
bool enqueue(int x) {
    if ((rear + 1) % N == front) return false;   // full
    q[rear] = x;
    rear = (rear + 1) % N;
    return true;
}
bool dequeue(int &x) {
    if (front == rear) return false;             // empty
    x = q[front];
    front = (front + 1) % N;
    return true;
}
int main() {
    for (int i = 1; i <= 4; i++) printf("%d", enqueue(i));
    int x;
    dequeue(x);
    printf(" %d %d\\n", x, enqueue(9));
}`, out: '1110 1 1' })
    ],
    viva: [
      V('What is the difference between a stack and a queue?', 'A stack is last-in, first-out and works at one end. A queue is first-in, first-out: we insert at the rear and delete from the front. Function calls use a stack; a printer uses a queue.', 'Stack = থালার গাদা, queue = ব্যাংকের লাইন।', ['Can you build a queue from two stacks?', 'Yes. Push into the first; when the second is empty, move everything across before popping. Each operation is amortised O(1).']),
      V('What is an abstract data type?', 'It is a model defined by its operations and their behaviour, not by its implementation. Stack is an ADT; an array or a linked list can implement it.', 'ADT বলে **কী** করা যাবে, data structure বলে **কীভাবে**।'),
      V('Why is array access O(1)?', 'Because the address is computed directly: base + i × element size. No traversal is needed.', 'ঠিকানা হিসাব করেই বের হয়, খুঁজতে হয় না।', ['Then why do most languages index from zero?', 'The index is an offset from the base address, so the first element has offset 0.']),
      V('What is the difference between a full, a complete and a perfect binary tree?', 'Full: every node has 0 or 2 children. Complete: all levels are filled except possibly the last, which is filled from the left. Perfect: all internal nodes have two children and all leaves are on the same level.', 'Perfect হলে full আর complete দুটোই হয়, উল্টোটা সবসময় নয়।', ['How many nodes does a perfect tree of height h have?', '2^(h+1) − 1, counting the height of a single node as 0.']),
      V('What does an inorder traversal of a BST give?', 'The keys in ascending order.', 'বাঁ (ছোট), নিজে, ডান (বড়), তাই আপনা থেকেই সাজানো।', ['So how would you check that a tree is a BST?', 'Do an inorder traversal and check that each key is greater than the previous one, or pass down the allowed range for each node.']),
      V('When does a BST become O(n)?', 'When the keys are inserted in sorted order, every node has one child and the tree becomes a chain. AVL and red-black trees prevent this by rebalancing.', '১, ২, ৩, ৪ ক্রমে ঢোকালে গাছ হয় না, লাঠি হয়।'),
      V('AVL or red-black tree: which would you choose?', 'AVL is more strictly balanced, so searching is slightly faster. Red-black trees need fewer rotations on updates, so libraries such as C++ std::map use them.', 'বেশি খোঁজা হলে AVL, বেশি ঢোকানো-মোছা হলে red-black।'),
      V('Is a heap the same as a BST?', 'No. A heap only orders each parent against its children, so it finds the maximum or minimum in O(1), but searching for an arbitrary key is O(n).', 'Heap জানে শুধু সেরা কে, বাকিরা কে কোথায় জানে না।', ['Which abstract data type does a heap implement?', 'A priority queue.']),
      V('What makes a good hash function?', 'It is deterministic, fast to compute, and spreads keys uniformly over the table so that collisions are few.', 'একই key সবসময় একই ঘর, আর ঘরগুলো সমানভাবে ভরা।', ['Why is a prime table size often recommended?', 'With k mod m, a prime m avoids common factors with patterns in the keys, so they spread better.']),
      V('What is the advantage of a doubly linked list?', 'It can be traversed in both directions, and a known node can be deleted in O(1), because its previous node is available. The cost is one more pointer per node.', 'পেছনে ফেরার রাস্তা আছে, দাম একটা বাড়তি pointer।'),
      V('How do you detect a loop in a linked list?', "Use Floyd's algorithm: a slow pointer moves one step and a fast pointer moves two. If they meet, there is a loop. It takes O(n) time and O(1) space.", 'গোল মাঠে দুজন দৌড়ালে দ্রুতজন একসময় ধীরজনকে ধরবেই।', ['How do you find where the loop starts?', 'Move one pointer back to the head and advance both one step at a time. They meet at the start of the loop.']),
      V('Where is a stack used inside a computer?', 'For function calls and recursion, expression evaluation, syntax parsing such as bracket matching, undo operations and depth-first search.', 'যেখানেই "শেষেরটা আগে ফেরাও", সেখানেই stack।')
    ] },

  { id: 'graph', icon: '🕸️', title: { bn: 'Graph, Tree ও Spanning Tree', en: 'Graphs, Trees & Spanning Trees' },
    map: ['Representation', 'BFS, DFS', 'Spanning tree, MST', 'Kruskal, Prim', 'Shortest path', 'Topological sorting'],
    written: [
      W(5, 'Define a graph. Compare the adjacency matrix and adjacency list representations.', 'Graph কী? Adjacency matrix আর list-এর তুলনা করো।',
        'A graph G = (V, E) is a set of vertices V and a set of edges E that join pairs of vertices. It may be directed or undirected, and weighted or unweighted.',
        'Matrix = পুরো ক্লাসের "কে কাকে চেনে" ছক, বেশিরভাগ ঘরই ফাঁকা। List = প্রত্যেকের নিজের বন্ধুর তালিকা।',
        { tb: [['', 'Adjacency matrix', 'Adjacency list'], ['Space', 'O(V²)', 'O(V + E)'], ['Is u–v an edge?', 'O(1)', 'O(degree of u)'], ['Visit all neighbours of u', 'O(V)', 'O(degree of u)'], ['Best for', 'Dense graphs', 'Sparse graphs']], end: 'Most real graphs are sparse, so the adjacency list is the usual choice. BFS and DFS take O(V + E) with a list but O(V²) with a matrix.' }),
      W(10, 'Explain BFS and DFS with algorithms. Show the order of visits from A in the graph with edges AB, AC, BC, BD, CD, CE, DE, DF, EF (take neighbours in alphabetical order). Give two applications of each.', 'BFS আর DFS অ্যালগরিদমসহ বোঝাও, A থেকে ক্রম দেখাও, ব্যবহার লেখো।',
        '**BFS** visits vertices level by level using a queue. **DFS** goes as deep as possible before backtracking, using recursion or a stack. Both mark visited vertices and run in O(V + E). **BFS from A: A B C D E F. DFS from A: A B C D E F.** The orders happen to be equal here, but the trees differ: BFS reaches D from B at level 2, while DFS reaches D from C at depth 3.',
        'BFS = পুকুরে ঢিল, ঢেউ সমানভাবে ছড়ায়। DFS = গোলকধাঁধায় এক পথ ধরে শেষ পর্যন্ত যাওয়া, আটকালে ফেরা।',
        { prog: `#include <iostream>
#include <queue>
#include <vector>
using namespace std;
vector<int> g[6];
bool seen[6];
void bfs(int s) {
    vector<bool> vis(6);
    queue<int> q;
    q.push(s); vis[s] = true;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        cout << char('A' + u) << ' ';
        for (int v : g[u]) if (!vis[v]) { vis[v] = true; q.push(v); }
    }
}
void dfs(int u) {
    seen[u] = true;
    cout << char('A' + u) << ' ';
    for (int v : g[u]) if (!seen[v]) dfs(v);
}
int main() {
    // pairs are listed so that every neighbour list is alphabetical
    for (auto e : {"AB", "AC", "BC", "BD", "CD", "CE", "DE", "DF", "EF"}) {
        int a = e[0] - 'A', b = e[1] - 'A';
        g[a].push_back(b); g[b].push_back(a);
    }
    bfs(0); cout << endl;
    dfs(0); cout << endl;
}`, out: 'A B C D E F\nA B C D E F', end: 'Applications of BFS: shortest path in an unweighted graph, and testing whether a graph is bipartite. Applications of DFS: cycle detection, and topological sorting.', lab: ['bfs', ''] }),
      W(10, "Define spanning tree and minimum spanning tree. Apply Kruskal's algorithm to the graph AB=4, AC=2, BC=1, BD=5, CD=8, CE=10, DE=2, DF=6, EF=3.", 'Spanning tree আর MST কী? Kruskal দিয়ে MST বের করো।',
        'A **spanning tree** of a connected graph is a subgraph that contains all the vertices, is connected and has no cycle, so it has exactly V − 1 edges. A **minimum spanning tree** is a spanning tree with the least total weight. **MST edges: BC(1), AC(2), DE(2), EF(3), BD(5). Total = 13.**',
        'সব গ্রামে বিদ্যুৎ যাবে, তার লাগবে সবচেয়ে কম, কোনো গোল চক্কর নয়। Kruskal সবচেয়ে সস্তা তার আগে ধরে; চক্র হলে ফেলে দেয়।',
        { ls: ['Sort all the edges by weight: 1, 2, 2, 3, 4, 5, 6, 8, 10.', 'Take the cheapest edge. If its two ends are already connected, it would make a cycle, so reject it; otherwise accept it.', 'Stop when V − 1 = 5 edges have been accepted.'], end: 'AB(4) is rejected because A and B are already joined through C. With union–find, the running time is dominated by sorting: **O(E log E)**, which is O(E log V).', lab: ['kruskal', ''],
          prog: `#include <algorithm>
#include <cstdio>
#include <vector>
using namespace std;
struct Edge { int w; char u, v; };
int parent[128];
int find(int x) { return parent[x] == x ? x : parent[x] = find(parent[x]); }
int main() {
    vector<Edge> e = {{4,'A','B'},{2,'A','C'},{1,'B','C'},{5,'B','D'},{8,'C','D'},{10,'C','E'},{2,'D','E'},{6,'D','F'},{3,'E','F'}};
    for (int i = 0; i < 128; i++) parent[i] = i;
    stable_sort(e.begin(), e.end(), [](const Edge &a, const Edge &b) { return a.w < b.w; });
    int total = 0;
    for (auto [w, u, v] : e)
        if (find(u) != find(v)) {
            parent[find(u)] = find(v);
            total += w;
            printf("%c%c ", u, v);
        }
    printf("= %d\\n", total);
}`, out: 'BC AC DE EF BD = 13' }),
      W(10, "Explain Prim's algorithm on the same graph, starting from A. Compare Prim's and Kruskal's algorithms.", 'একই গ্রাফে A থেকে Prim চালাও, Kruskal-এর সাথে তুলনা করো।',
        "Prim's algorithm grows **one** tree. At each step it adds the cheapest edge that joins a vertex inside the tree to a vertex outside it. From A: **AC(2), BC(1), BD(5), DE(2), EF(3); total 13**, the same as Kruskal's result.",
        'Prim = এক জায়গা থেকে কালি ছড়ানো। Kruskal = এখানে-ওখানে টুকরো বানিয়ে পরে জোড়া।',
        { tb: [['', 'Prim', 'Kruskal'], ['Grows', 'One connected tree', 'A forest that merges'], ['Chooses', 'Cheapest edge leaving the tree', 'Cheapest edge overall'], ['Data structure', 'Priority queue', 'Union–find'], ['Time', 'O(E log V) with a binary heap; O(V²) with a matrix', 'O(E log E)'], ['Better for', 'Dense graphs', 'Sparse graphs, or edges already sorted'], ['Disconnected graph', 'Covers only one component', 'Gives a minimum spanning forest']], lab: ['prim', ''] }),
      W(10, "State and prove the cut property. Use it to argue that Kruskal's algorithm is correct.", 'Cut property বলো ও প্রমাণ করো, আর তা দিয়ে Kruskal-এর সঠিকতা দেখাও।',
        '**Cut property:** split the vertices into two non-empty sets S and V − S. If e is the lightest edge crossing the cut, and all weights are distinct, then e belongs to every MST.',
        'নদীর দুই পাড় জোড়া দিতে অন্তত একটা সেতু লাগবেই। সবচেয়ে সস্তা সেতুটা বাদ দিয়ে দামিটা নিলে, বদলে দিলেই খরচ কমে, অর্থাৎ সেটা সেরা ছিল না।',
        { ls: ['Suppose an MST T does not contain e = (u, v).', 'T has a path from u to v. Since u and v lie on opposite sides of the cut, the path uses some edge f that crosses it.', 'Adding e to T makes a cycle that contains f. Removing f leaves a spanning tree T′ = T + e − f.', 'w(e) < w(f), so w(T′) < w(T). This contradicts T being minimum. Hence e is in every MST.'], end: "When Kruskal accepts an edge (u, v), take S as the component that contains u. No cheaper edge crosses this cut, because such an edge would already have been accepted. So the edge is the lightest one crossing the cut and is safe by the cut property. (With equal weights, the same argument shows that it belongs to at least one MST.)" }),
      W(10, "Explain Dijkstra's algorithm and find the shortest distances from A in the same graph. Why does it fail with negative edges?", 'Dijkstra বোঝাও, A থেকে সবার দূরত্ব বের করো। ঋণাত্মক edge-এ কেন ভুল হয়?',
        "Dijkstra's algorithm keeps a tentative distance for every vertex. It repeatedly takes the unvisited vertex with the smallest distance, fixes it, and relaxes its edges: if d[u] + w(u, v) < d[v], update d[v]. **Distances: A=0, C=2, B=3, D=8, E=10, F=13.**",
        'সবচেয়ে কাছেরজনকে "পাকা" ধরে এগোয়। ঋণাত্মক রাস্তা থাকলে পরে আরও সস্তা পথ বেরোতে পারে, কিন্তু সে তো আগেই পাকা বলে ফেলেছে।',
        { end: 'It is greedy: once a vertex is fixed, its distance is never changed. A negative edge found later could give a shorter path to a fixed vertex, so the result may be wrong. **Bellman–Ford** handles negative edges in O(VE) and also detects negative cycles. With a binary heap, Dijkstra takes O((V + E) log V).', lab: ['dijkstra', ''],
          prog: `#include <cstdio>
#include <queue>
#include <vector>
using namespace std;
int main() {
    vector<pair<int,int>> g[6];
    struct { char u, v; int w; } e[] = {{'A','B',4},{'A','C',2},{'B','C',1},{'B','D',5},{'C','D',8},{'C','E',10},{'D','E',2},{'D','F',6},{'E','F',3}};
    for (auto x : e) { g[x.u-'A'].push_back({x.v-'A', x.w}); g[x.v-'A'].push_back({x.u-'A', x.w}); }
    vector<int> d(6, 1e9);
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
    pq.push({d[0] = 0, 0});
    while (!pq.empty()) {
        auto [du, u] = pq.top(); pq.pop();
        if (du > d[u]) continue;
        for (auto [v, w] : g[u]) if (du + w < d[v]) pq.push({d[v] = du + w, v});
    }
    for (int i = 0; i < 6; i++) printf("%c=%d ", 'A' + i, d[i]);
    printf("\\n");
}`, out: 'A=0 B=3 C=2 D=8 E=10 F=13' }),
      W(5, 'What is topological sorting? Give an algorithm and state when it is possible.', 'Topological sort কী? অ্যালগরিদম দাও; কখন সম্ভব?',
        'It is a linear ordering of the vertices of a directed graph in which u comes before v for every edge u → v. It is possible **if and only if** the graph is a directed acyclic graph (DAG).',
        'কোন কোর্সের আগে কোনটা করতে হবে, সেই ক্রম। চক্র থাকলে কেউই আগে শুরু করতে পারে না।',
        { ls: ["Kahn's algorithm: compute the in-degree of every vertex.", 'Put all vertices with in-degree 0 into a queue.', 'Remove a vertex, output it, and reduce the in-degree of its neighbours. Any that drop to 0 join the queue.', 'If fewer than V vertices are output, the graph has a cycle.'], end: 'It takes O(V + E). Applications: course prerequisites, build systems, and job scheduling.' }),
      W(5, 'Prove that a tree with n vertices has exactly n − 1 edges. How many labelled spanning trees does the complete graph Kₙ have?', 'n শীর্ষের গাছে n − 1 টি edge, প্রমাণ করো। Kₙ-এর কয়টি spanning tree?',
        'By induction on n. **Base:** n = 1 has 0 edges. **Step:** assume it holds for n = k. A tree with k + 1 vertices has at least one leaf, because a longest path must end at a vertex of degree 1. Remove that leaf and its only edge. What remains is connected and acyclic, so it is a tree with k vertices and, by the assumption, k − 1 edges. Adding the leaf back gives k edges. ∎',
        'একটা পাতা ছিঁড়লে একটা শীর্ষ আর একটা edge কমে। ছিঁড়তে ছিঁড়তে একটা শীর্ষ থাকে, edge শূন্য।',
        { end: "By **Cayley's formula**, Kₙ has n^(n−2) labelled spanning trees. For example, K₃ has 3 and K₄ has 16." })
    ],
    viva: [
      V('What is the difference between a tree and a graph?', 'A tree is a connected graph with no cycle. Every tree is a graph, but a graph may have cycles or be disconnected.', 'গাছ মানে এমন গ্রাফ যেখানে দুজনের মাঝে ঠিক **একটাই** পথ।', ['How many edges must you add to a tree to create a cycle?', 'Just one. Any extra edge creates exactly one cycle.']),
      V('Can a graph have more than one minimum spanning tree?', 'Yes, when some edge weights are equal. If all the weights are distinct, the MST is unique.', 'দাম সমান হলে বিকল্প থাকে; সব দাম আলাদা হলে একটাই সেরা।'),
      V('Does the MST contain the shortest path between two vertices?', 'Not necessarily. An MST minimises the total weight of the tree, not the distance between any particular pair.', 'পুরো গ্রামের তারের খরচ কম হওয়া আর আমার বাড়ি থেকে তোমার বাড়ির পথ ছোট হওয়া এক কথা নয়।', ['Give a small example.', 'A triangle with AB=2, BC=2, AC=3. The MST is {AB, BC}, so A to C costs 4 in the tree, but the direct edge costs 3.']),
      V("Why does Kruskal's algorithm need union–find?", 'To test quickly whether the two ends of an edge are already in the same component. If they are, the edge would form a cycle. With path compression and union by rank, each test takes almost constant time.', 'প্রশ্ন একটাই: "তোমরা দুজন কি আগে থেকেই এক দলে?"'),
      V('Do Prim and Kruskal work with negative weights?', 'Yes. Only the order of the weights matters; adding a constant to every edge does not change the MST, because every spanning tree has V − 1 edges.', 'সবার দাম সমান হারে বাড়ালে কে সস্তা সেটা বদলায় না।', ['Does the same trick work for shortest paths?', 'No. Paths have different numbers of edges, so a constant changes them by different amounts.']),
      V('When would you use BFS instead of DFS?', 'For the shortest path in an unweighted graph, or when the target is likely to be near the source. DFS uses less memory on wide graphs and suits cycle detection and topological sorting.', 'কাছের কিছু খুঁজলে BFS, শেষ পর্যন্ত ঘাঁটতে হলে DFS।'),
      V('How do you detect a cycle in a directed graph?', 'Run DFS and mark each vertex as unvisited, active or finished. An edge to an active vertex is a back edge and means there is a cycle.', 'যার ভেতরে এখনো আছি, তার কাছেই আবার ফিরলে চক্র।', ['And in an undirected graph?', 'In DFS, meeting a visited vertex that is not the parent means a cycle. Union–find works too.']),
      V('What is a bipartite graph and how do you test for it?', 'Its vertices can be split into two sets so that every edge joins the two sets. Colour the graph with two colours by BFS; it is bipartite exactly when no edge joins equal colours, that is, when there is no odd cycle.', 'দুই দলে ভাগ, একই দলের কারো মধ্যে সম্পর্ক নেই।'),
      V('What are strongly connected components?', "They are maximal sets of vertices in a directed graph in which every vertex can reach every other. Kosaraju's and Tarjan's algorithms find them in O(V + E).", 'যে পাড়ায় সবাই সবার কাছে যেতে পারে, ফিরতেও পারে।'),
      V('What is the maximum number of edges in a simple undirected graph?', 'n(n − 1)/2, since each pair of vertices can have at most one edge.', 'n জনের মধ্যে হ্যান্ডশেকের সংখ্যা।', ['And in a directed graph without self-loops?', 'n(n − 1).']),
      V('What does Floyd–Warshall do?', 'It finds the shortest paths between all pairs of vertices in O(V³) by allowing one more intermediate vertex at a time. It allows negative edges but not negative cycles.', 'প্রতিবার জিজ্ঞেস করে: "k হয়ে গেলে কি সস্তা পড়ে?"'),
      V('Give a real-life use of a minimum spanning tree.', 'Laying electricity lines, network cable or water pipes at the least cost. It is also used in clustering and in approximating the travelling salesman problem.', 'ভাইভায় উদাহরণ দাও দেশের: "ইউনিয়নগুলোতে ফাইবার লাইন টানা।"')
    ] },

  { id: 'algo', icon: '⚙️', title: { bn: 'Algorithm', en: 'Algorithms' },
    map: ['Asymptotic notation', 'Recurrence, Master theorem', 'Divide and conquer', 'Greedy', 'Dynamic programming', 'NP-completeness'],
    written: [
      W(5, 'Define Big-O, Omega and Theta formally. Arrange in increasing order of growth: n!, n log n, 2ⁿ, log n, n², n, 1.', 'O, Ω, Θ-র সংজ্ঞা দাও, আর ফাংশনগুলো ছোট থেকে বড় সাজাও।',
        'Let f and g be non-negative functions of n.',
        'O = "এর বেশি নয়", Ω = "এর কম নয়", Θ = "ঠিক এরকমই"। Big-O মানেই worst case নয়: best case-এরও Big-O হয়।',
        { ls: ['f = O(g) if there are constants c > 0 and n₀ such that f(n) ≤ c·g(n) for all n ≥ n₀.', 'f = Ω(g) if there are constants c > 0 and n₀ such that f(n) ≥ c·g(n) for all n ≥ n₀.', 'f = Θ(g) if f = O(g) and f = Ω(g).'], end: 'Order: **1 < log n < n < n log n < n² < 2ⁿ < n!**' }),
      W(10, 'State the Master theorem and solve: (i) T(n) = 2T(n/2) + n (ii) T(n) = 4T(n/2) + n (iii) T(n) = 3T(n/4) + n log n (iv) T(n) = T(n/2) + 1.', 'Master theorem লেখো এবং চারটি recurrence সমাধান করো।',
        'For T(n) = aT(n/b) + f(n) with a ≥ 1 and b > 1, compare f(n) with n^(log_b a).',
        'দুজনের লড়াই: পাতাগুলোর মোট কাজ n^(log_b a) বনাম মূলের কাজ f(n)। যে বড় সে জেতে; সমান হলে একটা log বেশি।',
        { ls: ['If f(n) = O(n^(log_b a − ε)) for some ε > 0, then T(n) = Θ(n^(log_b a)).', 'If f(n) = Θ(n^(log_b a)), then T(n) = Θ(n^(log_b a) · log n).', 'If f(n) = Ω(n^(log_b a + ε)) and a·f(n/b) ≤ c·f(n) for some c < 1, then T(n) = Θ(f(n)).'],
          tb: [['', 'n^(log_b a)', 'Case', 'Answer'], ['(i)', 'n', '2', 'Θ(n log n)'], ['(ii)', 'n²', '1', 'Θ(n²)'], ['(iii)', 'n^0.79', '3', 'Θ(n log n)'], ['(iv)', '1', '2', 'Θ(log n)']] }),
      W(10, 'Write the quick sort algorithm. Derive its best and worst case complexity and compare it with merge sort.', 'Quick sort লেখো, best/worst case বের করো, merge sort-এর সাথে তুলনা করো।',
        'Quick sort picks a pivot, places smaller elements before it and larger ones after it, and sorts the two parts recursively. **Best case** (equal halves): T(n) = 2T(n/2) + O(n) = **O(n log n)**. **Worst case** (one side always empty, e.g. a sorted array with the last element as pivot): T(n) = T(n − 1) + O(n) = n + (n − 1) + … + 1 = **O(n²)**.',
        'Pivot মাঝামাঝি পড়লে দারুণ, একপাশে পড়লে বিপদ। তাই random pivot নেওয়া হয়।',
        { prog: `#include <cstdio>
#include <utility>
int partition(int a[], int lo, int hi) {
    int pivot = a[hi], i = lo - 1;
    for (int j = lo; j < hi; j++)
        if (a[j] < pivot) std::swap(a[++i], a[j]);
    std::swap(a[i + 1], a[hi]);
    return i + 1;
}
void quickSort(int a[], int lo, int hi) {
    if (lo >= hi) return;
    int p = partition(a, lo, hi);
    quickSort(a, lo, p - 1);
    quickSort(a, p + 1, hi);
}
int main() {
    int a[] = {7, 2, 9, 4, 1, 5};
    quickSort(a, 0, 5);
    for (int x : a) printf("%d ", x);
    printf("\\n");
}`, out: '1 2 4 5 7 9', tb: [['', 'Quick sort', 'Merge sort'], ['Average', 'O(n log n)', 'O(n log n)'], ['Worst', 'O(n²)', 'O(n log n)'], ['Extra space', 'O(log n) stack', 'O(n)'], ['Stable', 'No', 'Yes'], ['Good for', 'Arrays in memory', 'Linked lists and external sorting']] }),
      W(10, 'What is dynamic programming? Solve the 0/1 knapsack problem for weights {1, 3, 4, 5}, values {1, 4, 5, 7} and capacity 7.', 'Dynamic programming কী? 0/1 knapsack সমাধান করো।',
        'Dynamic programming solves a problem by combining solutions of **overlapping subproblems**, each solved once and stored. It needs **optimal substructure**. Let K[i][w] be the best value using the first i items and capacity w. Then K[i][w] = max(K[i−1][w], v_i + K[i−1][w − w_i]) if w_i ≤ w; otherwise it is K[i−1][w]. **The answer is 9**, taking the items of weight 3 and 4.',
        'প্রতিটি জিনিসের সামনে দুটো পথ: নেব বা নেব না। ছোট ব্যাগের উত্তর লিখে রাখলে বড় ব্যাগেরটা সহজ।',
        { tb: [['Item (w, v)', '0', '1', '2', '3', '4', '5', '6', '7'], ['(1, 1)', '0', '1', '1', '1', '1', '1', '1', '1'], ['(3, 4)', '0', '1', '1', '4', '5', '5', '5', '5'], ['(4, 5)', '0', '1', '1', '4', '5', '6', '6', '9'], ['(5, 7)', '0', '1', '1', '4', '5', '7', '8', '9']], end: 'Time and space are O(nW). This is **pseudo-polynomial**, because W is a number, not the length of the input.',
          prog: `#include <algorithm>
#include <cstdio>
int main() {
    int w[] = {1, 3, 4, 5}, v[] = {1, 4, 5, 7}, K[5][8] = {};
    for (int i = 1; i <= 4; i++) {
        for (int c = 0; c <= 7; c++) {
            K[i][c] = K[i - 1][c];
            if (w[i - 1] <= c) K[i][c] = std::max(K[i][c], v[i - 1] + K[i - 1][c - w[i - 1]]);
            printf("%d ", K[i][c]);
        }
        printf("\\n");
    }
}`, out: '0 1 1 1 1 1 1 1\n0 1 1 4 5 5 5 5\n0 1 1 4 5 6 6 9\n0 1 1 4 5 7 8 9' }),
      W(5, 'Distinguish between the greedy method and dynamic programming. Show with an example that greedy can fail.', 'Greedy আর DP-র পার্থক্য কী? Greedy ব্যর্থ হয় এমন উদাহরণ দাও।',
        'A greedy algorithm makes the locally best choice and never reconsiders it. Dynamic programming compares all the choices through subproblems. Greedy is correct only when the problem has the **greedy-choice property** as well as optimal substructure. **Counterexample:** make 6 with coins {1, 3, 4}. Greedy takes 4 + 1 + 1 = 3 coins, but the best is 3 + 3 = 2 coins.',
        'Greedy চোখের সামনের বড় নোটটা ধরে। কখনো কখনো দুটো মাঝারি নোটই সেরা।',
        { tb: [['', 'Greedy', 'Dynamic programming'], ['Choice', 'Local, never revised', 'Considers all options'], ['Speed', 'Usually faster', 'Slower, uses a table'], ['Correct', 'Only with a proof', 'Whenever the recurrence is right'], ['Examples', 'Huffman, Kruskal, fractional knapsack', 'LCS, 0/1 knapsack, Floyd–Warshall']],
          prog: `#include <algorithm>
#include <cstdio>
int main() {
    int coin[] = {4, 3, 1}, amount = 6, greedy = 0, best[7] = {0};
    for (int c : coin) { greedy += amount / c; amount %= c; }
    for (int s = 1; s <= 6; s++) {
        best[s] = 99;
        for (int c : coin) if (c <= s) best[s] = std::min(best[s], best[s - c] + 1);
    }
    printf("greedy=%d dp=%d\\n", greedy, best[6]);
}`, out: 'greedy=3 dp=2' }),
      W(10, 'Construct a Huffman code for a:5, b:9, c:12, d:13, e:16, f:45 and compute the total number of bits.', 'Huffman code বানাও, মোট কত বিট লাগবে বের করো।',
        'Repeatedly merge the two lowest frequencies: 5+9=14, 12+13=25, 14+16=30, 25+30=55, 45+55=100. Labelling left 0 and right 1 gives **f=0, c=100, d=101, a=1100, b=1101, e=111**. Total = 45·1 + 12·3 + 13·3 + 5·4 + 9·4 + 16·3 = **224 bits**. A fixed-length code needs 3 bits each: 300 bits.',
        'যে বেশি আসে তার কোড ছোট। সবচেয়ে কম দুজনকে বারবার জোড়া দাও। মোট বিট = প্রতিবারের যোগফলগুলোর যোগফল: ১৪+২৫+৩০+৫৫+১০০।',
        { end: 'It is a **prefix code**: no code is the prefix of another, so decoding is unambiguous. With a priority queue it takes O(n log n).',
          prog: `#include <cstdio>
#include <queue>
#include <vector>
int main() {
    std::priority_queue<int, std::vector<int>, std::greater<int>> pq;
    for (int f : {5, 9, 12, 13, 16, 45}) pq.push(f);
    int bits = 0;
    while (pq.size() > 1) {
        int a = pq.top(); pq.pop();
        int b = pq.top(); pq.pop();
        bits += a + b;
        pq.push(a + b);
    }
    printf("%d\\n", bits);
}`, out: '224' }),
      W(5, 'Define P, NP, NP-hard and NP-complete. What would it mean if an NP-complete problem had a polynomial-time algorithm?', 'P, NP, NP-hard, NP-complete কী? একটা NP-complete সহজে সমাধান হলে কী হবে?',
        'These classes describe decision problems.',
        'P = সহজে **সমাধান** করা যায়। NP = উত্তর হাতে পেলে সহজে **যাচাই** করা যায় (সুডোকু)। NP মানে "non-polynomial" নয়, এটা ভাইভার প্রিয় ফাঁদ।',
        { ls: ['P: solvable in polynomial time.', 'NP: a proposed solution can be verified in polynomial time. The name means nondeterministic polynomial, not "non-polynomial".', 'NP-hard: every problem in NP reduces to it in polynomial time. It need not be in NP itself.', 'NP-complete: both in NP and NP-hard, e.g. SAT, vertex cover, and the decision version of TSP.'], end: 'If any NP-complete problem were in P, then every problem in NP would be in P, so P = NP. Whether this is true is still unknown.' }),
      W(5, 'Write an iterative binary search and analyse it. What is wrong with mid = (low + high) / 2?', 'Iterative binary search লেখো। mid = (low + high) / 2-তে সমস্যা কোথায়?',
        'Binary search works on a **sorted** array and halves the range at each step, so T(n) = T(n/2) + O(1) = **O(log n)**. If low + high exceeds the largest int, the sum overflows. Writing low + (high − low) / 2 avoids this.',
        'অভিধানে শব্দ খোঁজা: মাঝখান খোলো, আগে না পরে দেখো, অর্ধেক বাদ।',
        { prog: `#include <cstdio>
int binarySearch(const int a[], int n, int key) {
    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (a[mid] == key) return mid;
        if (a[mid] < key) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}
int main() {
    int a[] = {2, 5, 8, 12, 16, 23, 38};
    printf("%d %d\\n", binarySearch(a, 7, 23), binarySearch(a, 7, 7));
}`, out: '5 -1' })
    ],
    viva: [
      V('What is the time complexity of an algorithm?', 'It describes how the number of basic operations grows with the input size, ignoring constants and lower-order terms.', 'সেকেন্ড নয়, **বাড়ার হার**। ডেটা দ্বিগুণ হলে কাজ কতগুণ?'),
      V('Is an O(n) algorithm always faster than an O(n²) one?', 'Not for small inputs, because constants matter. For large enough n, the O(n) algorithm wins. This is why libraries switch to insertion sort for short arrays.', 'ছোট দূরত্বে হেঁটেই আগে পৌঁছানো যায়, দূরে গেলে গাড়ি জেতে।'),
      V('What is the lower bound for comparison sorting?', 'Ω(n log n). A decision tree needs n! leaves, so its height is at least log₂(n!), which is Θ(n log n).', 'তুলনা করে সাজালে এর নিচে নামা অসম্ভব।', ['How does counting sort beat it?', 'It does not compare elements. It counts them, so it runs in O(n + k) when the keys lie in a small range k.']),
      V('What is a stable sort and why does it matter?', 'It keeps equal keys in their original order. That lets us sort by one field and then another, for example by name and then by department.', 'সমান নম্বরের দুজনের আগের ক্রম নষ্ট হয় না।', ['Name two stable and two unstable sorts.', 'Stable: merge sort and insertion sort. Unstable: quick sort and heap sort.']),
      V('Memoization or tabulation: what is the difference?', 'Memoization is top-down: recursion plus a cache, solving only the needed subproblems. Tabulation is bottom-up: it fills a table iteratively and avoids recursion overhead.', 'ওপর থেকে দরকারমতো, নাকি নিচ থেকে সব।'),
      V('What is backtracking?', 'It builds a solution step by step and abandons a partial solution as soon as it cannot lead to a valid one. N-Queens and Sudoku are typical examples.', 'ভুল গলিতে ঢুকলে শেষ পর্যন্ত না গিয়ে ফিরে এসো।', ['How is branch and bound different?', 'It is used for optimisation. It also prunes branches whose bound cannot beat the best solution found so far.']),
      V('What is amortised analysis?', 'It averages the cost over a sequence of operations. In a dynamic array, one push may cost O(n) when it resizes, but n pushes cost O(n) in total, so each is amortised O(1).', 'মাসে একদিন বড় বাজার, গড়ে দিনে অল্প খরচ।', ['Is it the same as the average case?', 'No. Amortised cost is a guarantee over any sequence; average case assumes a probability distribution of inputs.']),
      V('Which sort would you use for nearly sorted data?', 'Insertion sort, because it runs in O(n) when the data is almost sorted.', 'তাস হাতে সাজানোর মতো, অল্প একটু সরালেই হয়।'),
      V("What is Strassen's contribution?", 'He multiplied two 2 × 2 block matrices with 7 multiplications instead of 8, which gives T(n) = 7T(n/2) + O(n²), about O(n^2.81) instead of O(n³).', '৮ থেকে ৭, দেখতে ছোট, বড় matrix-এ বিশাল।'),
      V('How do you explain recursion to a first-year student?', 'A function that solves a smaller copy of the same problem, with a base case that stops it. I would draw the call stack for factorial(3) on the board.', 'লেকচারার ভাইভায় **পড়ানোর ধরন** দেখে। বোর্ডে এঁকে বোঝানোর কথা বলো।', ['What happens without a base case?', 'The calls never stop, and the program ends with a stack overflow.']),
      V('What is the halting problem?', 'Deciding whether an arbitrary program stops on a given input. Turing proved that no algorithm can solve it for every case, so it is undecidable.', 'সব প্রোগ্রাম থামবে কিনা, এমন কোনো সর্বজনীন পরীক্ষক হতে পারে না।'),
      V('What is an approximation algorithm?', 'A polynomial-time algorithm that guarantees an answer within a known factor of the optimum. For vertex cover, taking both ends of each uncovered edge gives at most twice the optimum.', 'সেরা উত্তর খুঁজতে যুগ লাগলে, কাছাকাছি উত্তর **গ্যারান্টিসহ**।')
    ] });
})();
