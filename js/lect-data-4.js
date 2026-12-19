/* 🎓 লেকচারার প্রস্তুতি — অংশ ৪: হাতে লেখা কোড, DLD, Architecture ও Microprocessor, Database, ছোট প্রশ্ন, সাধারণ জ্ঞান;
   আর আগের অংশে বাড়তি প্রশ্ন, কোন প্রশ্ন কোথায় এসেছিল (u), ও বারবার আসা টপিকের তালিকা (LECT_HOT) */
(function () {
  'use strict';
  const W = (m, q, b, a, x, o = {}) => ({ m, q, b, a, x, ...o });
  const V = (q, a, x, f, u) => ({ q, a, x, f, u });
  const L = window.LECT = window.LECT || [];
  const of = id => L.find(s => s.id === id);

  const LIST = (names, skip, off) => ({ w: 60 + names.length * 120, h: 120, nodes: Object.fromEntries(names.map((t, i) => ['n' + i, [60 + i * 120, 80, t, i === off ? 'bad' : t === 'NULL' ? 'off' : '']])),
    edges: [...names.slice(1).map((_, i) => ['n' + i, 'n' + (i + 1), '', i === off || i + 1 === off ? 'arrow leaf' : 'arrow']), ...(skip ? [['n' + skip[0], 'n' + skip[1], '', 'arrow good bend']] : [])] });
  const GATE = (w, h, nodes, edges) => ({ w, h, nodes, edges: edges.map(([a, b, l]) => [a, b, l || '', 'arrow']) });

  // ═══════════ আগের বিষয়ে বাড়তি প্রশ্ন ═══════════
  of('ds').written.unshift(
    W(10, 'Write functions to insert, delete and update a node in a singly linked list at the beginning, in the middle and at the end.', 'Linked list-এর শুরুতে, মাঝে ও শেষে insert, delete, update লেখো।',
      'Only one thing matters: **find the node before the position and change its link**. The beginning is a special case because `head` itself changes. Passing the address of `head` (a double pointer) handles all three cases with the same code.',
      'ট্রেনের বগি: মাঝের বগি খুলতে হলে আগের বগিটাকে পরেরটার সাথে জুড়ে দাও, তারপর বগিটা সরাও (`free`)। **আগে জোড়া, পরে কাটা**, নইলে বাকি ট্রেন হারাবে।',
      { u: 'Green, Daffodil', fig: LIST(['10', '20', '30', 'NULL'], [0, 2], 1), figcap: { bn: 'মাঝেরটা (20) মোছা: 10-এর তির 30-এ যায়, তারপর free(20)', en: 'Deleting the middle node: 10 now points to 30, then 20 is freed' }, ls: ['Beginning: the new node points to the old head, and head moves to the new node. To delete, head = head->next.', 'Middle: walk to position − 1; to insert, new->next = prev->next and prev->next = new; to delete, prev->next = prev->next->next.', 'End: the same steps, where the next pointer is NULL.'],
        prog: `#include <stdio.h>
#include <stdlib.h>
struct Node { int data; struct Node *next; };

/* returns the link that points to position pos (0 = beginning) */
struct Node **at(struct Node **head, int pos) {
    while (pos-- > 0 && *head != NULL) head = &(*head)->next;
    return head;
}
void insert(struct Node **head, int pos, int value) {
    struct Node **link = at(head, pos);
    struct Node *n = (struct Node *)malloc(sizeof(struct Node));
    if (n == NULL) exit(1);
    n->data = value;
    n->next = *link;
    *link = n;
}
void removeAt(struct Node **head, int pos) {
    struct Node **link = at(head, pos);
    struct Node *old = *link;
    if (old == NULL) return;          /* no such position */
    *link = old->next;
    free(old);
}
void update(struct Node **head, int pos, int value) {
    struct Node **link = at(head, pos);
    if (*link != NULL) (*link)->data = value;
}
void print(const struct Node *p) {
    for (; p != NULL; p = p->next) printf("%d -> ", p->data);
    printf("NULL\\n");
}
int main() {
    struct Node *head = NULL;
    insert(&head, 0, 20);             /* empty list  */
    insert(&head, 0, 10);             /* beginning   */
    insert(&head, 2, 40);             /* end         */
    insert(&head, 2, 30);             /* middle      */
    print(head);
    update(&head, 1, 25);
    print(head);
    removeAt(&head, 1);               /* middle      */
    removeAt(&head, 0);               /* beginning   */
    removeAt(&head, 1);               /* end         */
    print(head);
    removeAt(&head, 0);
    return 0;
}`, out: '10 -> 20 -> 30 -> 40 -> NULL\n10 -> 25 -> 30 -> 40 -> NULL\n30 -> NULL' }),
    W(10, 'Explain preorder, inorder, postorder and level-order traversal with algorithms. Write an algorithm to insert a node into a binary search tree and traverse the result.', 'চার রকম tree traversal অ্যালগরিদমসহ; BST-তে node insert লেখো।',
      'The names tell when the **root** is visited: before (pre), between (in) or after (post) the two subtrees. Level order visits the tree level by level, using a queue. All four take O(n). Inserting 50, 30, 70, 20, 40, 60, 80 gives the outputs shown.',
      '**মূল** কখন? pre = আগে, in = মাঝে, post = পরে। বাঁ সবসময় ডানের আগে।',
      { u: 'Green, Northern', lab: ['bst', '50 30 70 20 40 60 80'], tb: [['Traversal', 'Order', 'Typical use'], ['Preorder', 'Root, left, right', 'Copying a tree, prefix expression'], ['Inorder', 'Left, root, right', 'Sorted output of a BST'], ['Postorder', 'Left, right, root', 'Deleting a tree, postfix expression'], ['Level order', 'Top to bottom, left to right', 'Printing by levels']],
        prog: `#include <iostream>
#include <queue>
using namespace std;
struct Node { int key; Node *left = nullptr, *right = nullptr; Node(int k) : key(k) {} };
Node *insert(Node *root, int key) {
    if (root == nullptr) return new Node(key);
    if (key < root->key) root->left = insert(root->left, key);
    else if (key > root->key) root->right = insert(root->right, key);
    return root;                               // equal keys are ignored
}
void pre(Node *n)  { if (n) { cout << n->key << ' '; pre(n->left); pre(n->right); } }
void in(Node *n)   { if (n) { in(n->left); cout << n->key << ' '; in(n->right); } }
void post(Node *n) { if (n) { post(n->left); post(n->right); cout << n->key << ' '; } }
void level(Node *root) {
    queue<Node *> q;
    if (root) q.push(root);
    while (!q.empty()) {
        Node *n = q.front(); q.pop();
        cout << n->key << ' ';
        if (n->left) q.push(n->left);
        if (n->right) q.push(n->right);
    }
}
int main() {
    Node *root = nullptr;
    for (int k : {50, 30, 70, 20, 40, 60, 80}) root = insert(root, k);
    pre(root); cout << endl;
    in(root); cout << endl;
    post(root); cout << endl;
    level(root); cout << endl;
}`, out: '50 30 20 40 70 60 80\n20 30 40 50 60 70 80\n20 40 30 60 80 70 50\n50 30 70 20 40 60 80' }));
  of('ds').written.push(
    W(5, 'Simulate the insertion of 9, 4, 7, 1, 6 into a min-heap, then delete the minimum. Differentiate between a min-heap and a max-heap.', 'Min-heap-এ 9, 4, 7, 1, 6 ঢোকাও, তারপর সবচেয়ে ছোটটা মোছো।',
      'In a min-heap every parent is less than or equal to its children, so the minimum is at the root; a max-heap is the opposite. To **insert**, put the key at the end and move it up while it is smaller than its parent. To **delete the minimum**, move the last key to the root and push it down, swapping with the smaller child.',
      'নতুনজন শেষ চেয়ারে বসে, বসের চেয়ে ছোট হলে জায়গা বদলায়, যতক্ষণ দরকার।',
      { u: 'Northern, Hamdard', lab: ['minheap', '9 4 7 1 6'], tb: [['Step', 'Array', 'What happened'], ['Insert 9', '9', 'Root'], ['Insert 4', '4 9', '4 < 9, swap'], ['Insert 7', '4 9 7', '7 > 4, stays'], ['Insert 1', '1 4 7 9', '1 moves above 9, then above 4'], ['Insert 6', '1 4 7 9 6', '6 > 4, stays'], ['Delete min', '4 6 7 9', '6 goes to the root, then swaps with 4']],
        prog: `#include <cstdio>
#include <utility>
#include <vector>
using namespace std;
vector<int> h;
void show() { for (int x : h) printf("%d ", x); printf("\\n"); }
void insert(int x) {
    h.push_back(x);
    for (int i = h.size() - 1; i > 0 && h[i] < h[(i - 1) / 2]; i = (i - 1) / 2) swap(h[i], h[(i - 1) / 2]);
}
int removeMin() {
    int top = h[0], i = 0, n = h.size() - 1;
    h[0] = h.back();
    h.pop_back();
    while (2 * i + 1 < n) {
        int c = 2 * i + 1;
        if (c + 1 < n && h[c + 1] < h[c]) c++;
        if (h[i] <= h[c]) break;
        swap(h[i], h[c]);
        i = c;
    }
    return top;
}
int main() {
    for (int x : {9, 4, 7, 1, 6}) { insert(x); show(); }
    int m = removeMin();
    printf("removed %d: ", m);
    show();
}`, out: '9\n4 9\n4 9 7\n1 4 7 9\n1 4 7 9 6\nremoved 1: 4 6 7 9' }));
  of('ds').viva.push(
    V('What is the difference between a binary tree and a binary search tree?', 'In a binary tree each node has at most two children, with no rule about the keys. A BST is a binary tree in which left keys are smaller and right keys are larger than the node, so searching takes O(h) instead of O(n).', 'BST = নিয়ম মানা binary tree। সব BST binary tree, উল্টোটা নয়।'),
    V('What are the advantages of a linked list?', 'It grows and shrinks at run time, needs no large contiguous block, and allows O(1) insertion and deletion at a known position.', 'আগে থেকে কত লাগবে জানা না থাকলে সুবিধা।', ['And its disadvantages?', 'No random access, extra memory for pointers, and poor cache performance.'], 'LUSA'));
  of('graph').viva.push(V('What is the difference between BFS and DFS?', 'BFS uses a queue, explores level by level, and finds the shortest path in an unweighted graph. DFS uses a stack or recursion, goes deep first, and usually needs less memory on wide graphs. Both take O(V + E).', 'Queue বনাম stack, চওড়া বনাম গভীর।'));
  of('algo').written.push(
    W(5, 'What are time complexity and space complexity? Find both for the given code.', 'Time ও space complexity কী? নিচের কোডে কত?',
      '**Time complexity** is how the number of steps grows with the input size n. **Space complexity** is how the extra memory grows with n. Here the outer loop runs n times and the inner loop n − i − 1 times, so the total is (n − 1) + (n − 2) + … + 0 = n(n − 1)/2 = **O(n²)** time. Only a few variables are used, so the extra space is **O(1)**.',
      'রান্নায় কত সময়, আর কয়টা হাঁড়ি।',
      { u: 'LUSA', code: `#include <stdio.h>
int main() {
    int a[] = {3, 5, 1, 4}, n = 4, steps = 0, inversions = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++) {
            steps++;
            if (a[i] > a[j]) inversions++;
        }
    printf("%d steps, %d inversions\\n", steps, inversions);
    return 0;
}`, out: '6 steps, 3 inversions', end: 'We often trade one for the other: a hash table uses O(n) space to make searching O(1) on average.' }));
  of('dm').written.push(
    W(5, 'Prove by induction that 1 + 2 + … + n = n(n + 1)/2 for every n ≥ 1.', 'আরোহে প্রমাণ করো: 1 + 2 + … + n = n(n + 1)/2।',
      'Let P(n) be the given statement.',
      'প্রথম ডমিনো পড়ে; আর k নম্বর পড়লে k + 1 নম্বরও পড়ে।',
      { u: 'Daffodil', ls: ['Base case: for n = 1, the left side is 1 and the right side is 1(2)/2 = 1.', 'Hypothesis: assume 1 + 2 + … + k = k(k + 1)/2.', 'Step: 1 + … + k + (k + 1) = k(k + 1)/2 + (k + 1) = (k + 1)(k + 2)/2, which is P(k + 1).'], end: 'So P(n) is true for all n ≥ 1. ∎' }),
    W(5, 'A disease affects 1% of plants. A test detects it in 90% of diseased plants and gives a false alarm in 5% of healthy ones. A plant tests positive. What is the probability that it is diseased?', 'Bayes-এর উপপাদ্য: পরীক্ষায় positive এলে সত্যি রোগ থাকার সম্ভাবনা কত?',
      'Let D be "diseased" and + be "tests positive". By **Bayes\' theorem**, P(D | +) = P(+ | D)P(D) / [P(+ | D)P(D) + P(+ | D′)P(D′)] = (0.9 × 0.01) / (0.9 × 0.01 + 0.05 × 0.99) = 0.009 / 0.0585 ≈ **0.154**.',
      '১০,০০০ গাছ ধরো: রোগী ১০০, ধরা পড়ে ৯০। সুস্থ ৯,৯০০, ভুল করে ধরা পড়ে ৪৯৫। তাহলে ৫৮৫ জনের মধ্যে সত্যি রোগী ৯০, মানে ১৫%।',
      { u: 'Northern', end: 'The answer is small because the disease is rare: most positives come from the many healthy plants.' }));
  of('se').written.push(
    W(5, 'How would you test a for loop? Design test cases for a loop that can run at most n times.', 'একটা for loop কীভাবে test করবে? সর্বোচ্চ n বার চলে এমন লুপের test case লেখো।',
      'Loop testing is a white-box technique that concentrates on the **boundaries** of the number of iterations.',
      'লুপের ভুল হয় দরজায়: একবারও না ঢোকা, একবার বেশি, একবার কম (**off-by-one**)।',
      { u: 'Daffodil', tb: [['Test', 'Iterations', 'Finds'], ['1', '0 (skip the loop)', 'Uninitialised variables, empty input'], ['2', '1', 'Errors in the first pass'], ['3', '2', 'Errors in carrying values over'], ['4', 'A typical m < n', 'Normal behaviour'], ['5', 'n − 1 and n', 'Upper boundary'], ['6', 'n + 1 (must be refused)', 'Off-by-one and overflow']], end: 'For nested loops, test the innermost loop first with the outer ones at their minimum, and then work outwards.' }));
  of('oop').written.push(
    W(5, 'What are the advantages of object-oriented programming over procedural programming?', 'Procedural-এর তুলনায় OOP-র সুবিধা কী?',
      'Procedural programming divides a program into functions that work on shared data. OOP divides it into objects that own their data.',
      'সবার টাকা এক ড্রয়ারে রাখা, আর প্রত্যেকের নিজের মানিব্যাগ।',
      { u: 'LUSA', tb: [['Advantage', 'Why'], ['Reusability', 'Inheritance and composition reuse tested classes'], ['Data security', 'Private data can be changed only through methods'], ['Maintainability', 'A change stays inside one class'], ['Extensibility', 'Polymorphism lets new types be added without changing old code'], ['Better modelling', 'Objects correspond to real things']], end: 'Limits: more design effort, and some overhead that small programs do not need.' }));

  // ═══════════ নতুন বিষয় ═══════════
  L.push(
  { id: 'code', icon: '✍️', title: { bn: 'হাতে লেখা কোড', en: 'Coding by Hand' },
    map: ['Prime, palindrome', 'Array, two pointers', 'Recursion', 'Backtracking', 'Code correction', 'Output tracing'],
    written: [
      W(5, 'Write a function to check whether a number is prime, and print all primes up to 50. Why is it enough to test up to √n?', 'Prime কিনা দেখার ফাংশন লেখো। √n পর্যন্ত দেখলেই চলে কেন?',
        'A prime has exactly two divisors, so 0 and 1 are not prime. If n = a × b, both factors cannot be larger than √n, so at least one divisor appears by √n. The time is **O(√n)**.',
        '৩৬-এর জোড়া: ২×১৮, ৩×১২, ৪×৯, ৬×৬। ৬-এর পরে শুধু আগের জোড়াগুলোই উল্টে আসে।',
        { u: 'ZHSUST', prog: `#include <stdio.h>
int isPrime(int n) {
    if (n < 2) return 0;
    for (int i = 2; i <= n / i; i++)      /* same as i * i <= n, without overflow */
        if (n % i == 0) return 0;
    return 1;
}
int main() {
    for (int n = 0; n <= 50; n++)
        if (isPrime(n)) printf("%d ", n);
    printf("\\n");
    return 0;
}`, out: '2 3 5 7 11 13 17 19 23 29 31 37 41 43 47' }),
      W(5, 'Write a program to check whether a number is a palindrome.', 'একটা সংখ্যা palindrome কিনা দেখো।',
        'Reverse the digits: take the last digit with `% 10`, add it to the reversed number multiplied by 10, and drop it with `/ 10`. The number is a palindrome if the result equals the original. Save the original first, because the loop destroys n.',
        'সবচেয়ে কমন ভুল: শেষে `n == rev` তুলনা করা। ততক্ষণে n শূন্য! আসলটা আলাদা রাখো।',
        { u: 'Northern', prog: `#include <stdio.h>
int isPalindrome(int n) {
    int original = n;
    long long rev = 0;
    if (n < 0) return 0;
    while (n > 0) {
        rev = rev * 10 + n % 10;
        n /= 10;
    }
    return rev == original;
}
int main() {
    int test[] = {12321, 1234, 7, 1001};
    for (int i = 0; i < 4; i++)
        printf("%d %s\\n", test[i], isPalindrome(test[i]) ? "yes" : "no");
    return 0;
}`, out: '12321 yes\n1234 no\n7 yes\n1001 yes' }),
      W(5, 'Reverse an array in place. Then use the two-pointer technique to find a pair with a given sum in a sorted array.', 'Array উল্টাও; two-pointer দিয়ে sorted array-তে যোগফল মেলা জোড়া খোঁজো।',
        'Both use two indexes that move towards each other. For the pair sum, if the sum is too small, move the left pointer to a larger value; if it is too large, move the right pointer to a smaller one. Each step removes one element, so it takes **O(n)** instead of O(n²), with O(1) extra space.',
        'সারির দুই মাথায় দুজন। যোগফল কম হলে বাঁয়েরজন এগোয়, বেশি হলে ডানেরজন পেছায়। **আগে sorted হতে হবে।**',
        { u: 'Daffodil, ZHSUST', prog: `#include <stdio.h>
void reverse(int a[], int n) {
    for (int i = 0, j = n - 1; i < j; i++, j--) {
        int t = a[i]; a[i] = a[j]; a[j] = t;
    }
}
int findPair(const int a[], int n, int target, int *x, int *y) {
    int i = 0, j = n - 1;
    while (i < j) {
        int sum = a[i] + a[j];
        if (sum == target) { *x = a[i]; *y = a[j]; return 1; }
        if (sum < target) i++;
        else j--;
    }
    return 0;
}
int main() {
    int a[] = {15, 11, 7, 4, 1}, x, y;
    reverse(a, 5);
    for (int i = 0; i < 5; i++) printf("%d ", a[i]);
    printf("\\n");
    if (findPair(a, 5, 15, &x, &y)) printf("%d + %d = 15\\n", x, y);
    return 0;
}`, out: '1 4 7 11 15\n4 + 11 = 15' }),
      W(10, 'Print all permutations of a string using backtracking. Draw the recursion and state the complexity.', 'Backtracking দিয়ে string-এর সব permutation ছাপাও।',
        'Fix one position at a time: swap each remaining character into it, solve the rest recursively, and **swap back** to restore the string. This undo step is the backtracking. There are n! permutations of length n, so the time is **O(n · n!)**.',
        'প্রথম চেয়ারে একে একে সবাইকে বসাও, বাকিদের সাজাও, তারপর **আগের জায়গায় ফেরত পাঠাও**। ফেরত না পাঠালে তালগোল।',
        { u: 'Northern', prog: `#include <stdio.h>
void swap(char *x, char *y) { char t = *x; *x = *y; *y = t; }
void permute(char s[], int k, int n) {
    if (k == n) { printf("%s ", s); return; }
    for (int i = k; i < n; i++) {
        swap(&s[k], &s[i]);          /* choose  */
        permute(s, k + 1, n);        /* explore */
        swap(&s[k], &s[i]);          /* undo    */
    }
}
int main() {
    char s[] = "ABC";
    permute(s, 0, 3);
    printf("\\n");
    return 0;
}`, out: 'ABC ACB BAC BCA CBA CAB', fig: { w: 620, h: 200, nodes: { r: [310, 30, 'ABC', 'cur'], a: [110, 95, 'A|BC'], b: [310, 95, 'B|AC'], c: [510, 95, 'C|BA'], d: [60, 165, 'ABC', 'good'], e: [160, 165, 'ACB', 'good'], f: [260, 165, 'BAC', 'good'], g: [360, 165, 'BCA', 'good'], h: [460, 165, 'CBA', 'good'], i: [560, 165, 'CAB', 'good'] }, edges: [['r', 'a'], ['r', 'b'], ['r', 'c'], ['a', 'd'], ['a', 'e'], ['b', 'f'], ['b', 'g'], ['c', 'h'], ['c', 'i']] } }),
      W(10, 'Write a program for the Tower of Hanoi with n disks. Derive the number of moves.', 'n ডিস্কের Tower of Hanoi লেখো; কয় চাল লাগে বের করো।',
        'To move n disks from A to C: move n − 1 disks to B, move the largest disk to C, then move the n − 1 disks from B to C. So M(n) = 2M(n − 1) + 1 with M(1) = 1, which gives **M(n) = 2ⁿ − 1**, i.e. O(2ⁿ).',
        'সবচেয়ে বড়টা সরাতে হলে ওপরের সবাইকে আগে মাঝখানে রাখতে হবে। বাকিটা একই কাজ, এক ডিস্ক কমে।',
        { u: 'Northern', prog: `#include <stdio.h>
int moves = 0;
void hanoi(int n, char from, char via, char to) {
    if (n == 0) return;
    hanoi(n - 1, from, to, via);
    printf("%d:%c-%c ", n, from, to);
    moves++;
    hanoi(n - 1, via, from, to);
}
int main() {
    hanoi(3, 'A', 'B', 'C');
    printf("\\n%d moves\\n", moves);
    return 0;
}`, out: '1:A-C 2:A-B 1:C-B 3:A-C 1:B-A 2:B-C 1:A-C\n7 moves', end: 'By induction: M(n) = 2(2ⁿ⁻¹ − 1) + 1 = 2ⁿ − 1. With 64 disks at one move per second, it would take about 585 billion years.' }),
      W(10, 'Find and correct the errors in this program, which should print the average of 5 marks:\nint main() { int m[5], i, sum; for (i = 1; i <= 5; i++) scanf("%d", m[i]); for (i = 0; i < 5; i++); sum += m[i]; printf("%d", sum / 5); }', 'প্রোগ্রামের ভুলগুলো খুঁজে ঠিক করো।',
        'There are six errors. The corrected program is shown below; it uses fixed marks instead of scanf so that the output can be checked.',
        'ভুল খোঁজার চেকলিস্ট: **header, শুরুর মান, `&`, সীমানা (0 থেকে n−1), বাড়তি `;`, পূর্ণসংখ্যার ভাগ**।',
        { u: 'Daffodil', tb: [['Error', 'Why it is wrong', 'Correction'], ['No #include <stdio.h>', 'printf and scanf are not declared', 'Add the header'], ['sum is not initialised', 'It starts with garbage', 'int sum = 0;'], ['i = 1; i <= 5', 'Writes to m[5], outside the array', 'i = 0; i < 5'], ['scanf("%d", m[i])', 'scanf needs an address', '&m[i]'], ['for (...);', 'The semicolon makes the loop body empty', 'Remove it'], ['sum / 5', 'Integer division loses the fraction', 'sum / 5.0 with %.2f']],
          prog: `#include <stdio.h>
int main() {
    int m[5] = {70, 65, 80, 90, 72};   /* or: scanf("%d", &m[i]); in a loop */
    int i, sum = 0;
    for (i = 0; i < 5; i++)
        sum += m[i];
    printf("%.2f\\n", sum / 5.0);
    return 0;
}`, out: '75.40' }),
      W(5, 'Trace the output of the following program.', 'আউটপুট trace করো।',
        'Make a table with one row for each pass of the loop and fill it in step by step. `break` leaves the switch, not the loop; a case without `break` falls through to the next one.',
        'মাথায় নয়, **খাতায় টেবিল** করো। পরীক্ষক টেবিল দেখলেই আংশিক নম্বর দেন।',
        { code: `#include <stdio.h>
int main() {
    int x = 0;
    for (int i = 1; i <= 4; i++) {
        switch (i) {
            case 1: x += 1;  break;
            case 2: x += 10;         /* falls through */
            case 3: x += 100; break;
            default: x *= 2;
        }
        printf("%d ", x);
    }
    printf("\\n");
    return 0;
}`, out: '1 111 211 422', tb: [['i', 'Action', 'x'], ['1', '+1', '1'], ['2', '+10, then falls through +100', '111'], ['3', '+100', '211'], ['4', '×2', '422']], warn: true }),
      W(5, 'Write a function that sorts an array with bubble sort and stops early if the array is already sorted.', 'Bubble sort লেখো, আগেই সাজানো থাকলে যেন থেমে যায়।',
        'Compare neighbours and swap them if they are out of order; after each pass the largest remaining element is in place. If a pass makes no swap, the array is sorted. Best case **O(n)**, worst and average case **O(n²)**, extra space O(1). It is stable.',
        'পানির বুদবুদের মতো বড়রা একে একে ডান মাথায় চলে যায়।',
        { prog: `#include <stdio.h>
int bubbleSort(int a[], int n) {
    int passes = 0;
    for (int end = n - 1; end > 0; end--) {
        int swapped = 0;
        passes++;
        for (int i = 0; i < end; i++)
            if (a[i] > a[i + 1]) {
                int t = a[i]; a[i] = a[i + 1]; a[i + 1] = t;
                swapped = 1;
            }
        if (!swapped) break;
    }
    return passes;
}
int main() {
    int a[] = {5, 1, 4, 2, 8}, b[] = {1, 2, 3, 4, 5};
    int p = bubbleSort(a, 5), q = bubbleSort(b, 5);
    for (int i = 0; i < 5; i++) printf("%d ", a[i]);
    printf("\\npasses: %d and %d\\n", p, q);
    return 0;
}`, out: '1 2 4 5 8\npasses: 3 and 1' })
    ],
    viva: [
      V('How do you swap two variables without a third one?', 'a = a + b; b = a − b; a = a − b; or with XOR: a ^= b; b ^= a; a ^= b. In practice a temporary variable is clearer, and the sum can overflow.', 'পারি বলে দেখাও, তারপর বলো কেন **করব না**। সেটাই শিক্ষকের উত্তর।'),
      V('How do you check whether a number is a power of two?', 'n > 0 and (n & (n − 1)) == 0, because a power of two has exactly one bit set.', '৮ = 1000, ৭ = 0111, মিলিয়ে শূন্য।'),
      V('What is the time complexity of recursive Fibonacci, and how do you improve it?', 'It is exponential, because the same values are computed again and again. Storing results, or a simple loop, makes it O(n).', 'একই অঙ্ক হাজারবার না করে একবার লিখে রাখো।'),
      V('How do you find the second largest element in one pass?', 'Keep two variables, largest and second. If x is greater than the largest, shift the largest to second; otherwise, if x lies strictly between them, update second.', 'চ্যাম্পিয়ন হারলে সে রানার-আপ হয়।', ['What should happen if all elements are equal?', 'There is no second largest, so the program must report that instead of printing a wrong value.']),
      V('What is backtracking in one sentence?', 'Make a choice, explore it, and undo it if it does not lead to a solution.', 'বাছো, যাও, ফেরো।')
    ] },

  { id: 'dld', icon: '🔌', title: { bn: 'Digital Logic Design', en: 'Digital Logic Design' },
    map: ['Logic circuit design', 'SOP, POS', 'K-map', 'Half and full adder', 'Multiplexer', 'Flip-flop', 'Logic families'],
    written: [
      W(5, "Draw the logic circuit of F = AB' + AB and simplify it.", "F = AB' + AB-এর circuit আঁকো ও সরল করো।",
        "The direct circuit needs one NOT gate, two AND gates and one OR gate. Simplifying: F = AB′ + AB = A(B′ + B) = A · 1 = **A**. So no gate is needed at all: the output is a wire from A.",
        'B থাকুক বা না থাকুক, A থাকলেই ফল ১। তাহলে B-র কোনো কাজ নেই। **আগে দুটোই আঁকো, তারপর সরল রূপ দেখাও।**',
        { u: 'Northern', fig: GATE(560, 210, { A: [40, 40, 'A', 'good'], B: [40, 115, 'B', 'good'], N: [150, 175, 'NOT'], y: [300, 45, 'AND'], x: [300, 165, 'AND'], o: [430, 105, 'OR', 'cur'], F: [525, 105, 'F', 'key'] }, [['A', 'y'], ['B', 'y'], ['A', 'x'], ['B', 'N'], ['N', 'x', "B'"], ['y', 'o', 'AB'], ['x', 'o', "AB'"], ['o', 'F']]), tb: [['A', 'B', "AB'", 'AB', 'F'], ['0', '0', '0', '0', '0'], ['0', '1', '0', '0', '0'], ['1', '0', '1', '0', '1'], ['1', '1', '0', '1', '1']] }),
      W(10, 'Design a half adder and a full adder. Show how a full adder is made from two half adders.', 'Half adder ও full adder ডিজাইন করো; দুই half adder দিয়ে full adder।',
        'A **half adder** adds two bits: **S = A ⊕ B, C = AB**. A **full adder** also adds the carry-in: **S = A ⊕ B ⊕ Cin** and **Cout = AB + Cin(A ⊕ B)**.',
        'খাতায় যোগের মতো: প্রথম ঘরে হাতে কিছু থাকে না (half), পরের ঘরগুলোয় "হাতে এক" আসে (full)।',
        { tb: [['A', 'B', 'Cin', 'S', 'Cout'], ['0', '0', '0', '0', '0'], ['0', '0', '1', '1', '0'], ['0', '1', '0', '1', '0'], ['0', '1', '1', '0', '1'], ['1', '0', '0', '1', '0'], ['1', '0', '1', '0', '1'], ['1', '1', '0', '0', '1'], ['1', '1', '1', '1', '1']],
          fig: GATE(640, 200, { A: [35, 40, 'A', 'good'], B: [35, 95, 'B', 'good'], C: [35, 165, 'Cin', 'good'], h1: [170, 68, 'Half adder 1', 'cur'], h2: [350, 100, 'Half adder 2', 'cur'], o: [500, 45, 'OR'], S: [600, 130, 'S', 'key'], K: [600, 45, 'Cout', 'key'] }, [['A', 'h1'], ['B', 'h1'], ['h1', 'h2', 'A⊕B'], ['C', 'h2'], ['h1', 'o', 'AB'], ['h2', 'o'], ['h2', 'S'], ['o', 'K']]), end: 'Four full adders in a chain make a 4-bit **ripple-carry adder**. Its delay grows with the number of bits; a carry look-ahead adder computes the carries in parallel.' }),
      W(5, 'Explain sum of products and product of sums. Write F(A, B, C) = Σm(1, 4, 5, 6, 7) in canonical SOP and POS form and simplify it.', 'SOP আর POS কী? F = Σm(1,4,5,6,7) দুই রূপে লেখো ও সরল করো।',
        'In **SOP**, AND terms (minterms, for the rows where F = 1) are joined by OR. In **POS**, OR terms (maxterms, for the rows where F = 0) are joined by AND.',
        'SOP দেখে কোথায় ১, সেখানে ০ মানে বার। POS দেখে কোথায় ০, সেখানে **১ মানে বার**, ঠিক উল্টো।',
        { ls: ["SOP: F = A′B′C + AB′C′ + AB′C + ABC′ + ABC.", 'F is 0 at rows 0, 2 and 3, so F = ΠM(0, 2, 3).', 'POS: F = (A + B + C)(A + B′ + C)(A + B′ + C′).'], end: 'Simplified: minterms 4, 5, 6, 7 give A, and 1, 5 give B′C, so **F = A + B′C**. In POS form this is (A + B′)(A + C).' }),
      W(10, 'Simplify F(A, B, C, D) = Σm(0, 2, 5, 7, 8, 10, 13, 15) with a K-map. State the rules of grouping.', 'K-map দিয়ে সরল করো; group করার নিয়ম লেখো।',
        'Rows are AB and columns are CD, both in Gray-code order (00, 01, 11, 10), so that neighbouring cells differ in one variable.',
        'কমলালেবুর খোসা মেলে ধরার মতো: ডান মাথা বাঁ মাথার পাশেই, চার কোনাও একে অন্যের প্রতিবেশী। যে অক্ষর বদলায় সেটা বাদ।',
        { tb: [['AB \\ CD', '00', '01', '11', '10'], ['00', '1', '0', '0', '1'], ['01', '0', '1', '1', '0'], ['11', '0', '1', '1', '0'], ['10', '1', '0', '0', '1']], ls: ['Group only 1s, in sizes 1, 2, 4, 8 or 16.', 'Make the groups as large and as few as possible; they may overlap.', 'The edges wrap around, so the four corners form one group.', 'Don\'t-care cells may be used as 1 when that helps.'], end: 'The four middle cells give **BD** and the four corners give **B′D′**. So **F = BD + B′D′ = (B ⊕ D)′**, a single XNOR gate.' }),
      W(10, 'What is a flip-flop? Give the characteristic tables of SR, JK, D and T flip-flops. What is the race-around condition?', 'Flip-flop কী? SR, JK, D, T-এর টেবিল; race-around কী?',
        'A flip-flop is a bistable circuit that stores **one bit** and changes only at a clock edge. A **latch** is level-sensitive: it can change during the whole time that its enable is active.',
        'D = যা দাও তাই রাখে। T = সুইচ, চাপলে উল্টায়। JK = SR-এর সেই নিষিদ্ধ ঘরটাকে কাজে লাগানো: দুটোই ১ হলে উল্টায়।',
        { tb: [['Type', 'Inputs', 'Next state Q⁺', 'Equation'], ['SR', '00 / 01 / 10 / 11', 'Q / 0 / 1 / not allowed', 'S + R′Q, with SR = 0'], ['JK', '00 / 01 / 10 / 11', 'Q / 0 / 1 / Q′', 'JQ′ + K′Q'], ['D', '0 / 1', '0 / 1', 'D'], ['T', '0 / 1', 'Q / Q′', 'T ⊕ Q']], end: '**Race-around** happens in a level-triggered JK latch with J = K = 1: if the clock stays high longer than the propagation delay, the output toggles again and again. A master–slave or edge-triggered design prevents it.' }),
      W(5, 'What is a multiplexer? Implement F(A, B, C) = Σm(1, 2, 6, 7) with a 4-to-1 multiplexer.', 'Multiplexer কী? 4-to-1 MUX দিয়ে F বানাও।',
        'A multiplexer sends one of 2ⁿ inputs to a single output, chosen by n select lines. For 4-to-1: Y = S₁′S₀′I₀ + S₁′S₀I₁ + S₁S₀′I₂ + S₁S₀I₃. Use A and B as the select lines and express F in terms of C for each pair.',
        'রেলের পয়েন্টসম্যান: চার লাইন থেকে কোন ট্রেন মূল লাইনে উঠবে, সে ঠিক করে।',
        { u: 'Northern', tb: [['A B', 'F for C = 0', 'F for C = 1', 'Input'], ['0 0', '0', '1', 'I₀ = C'], ['0 1', '1', '0', "I₁ = C′"], ['1 0', '0', '0', 'I₂ = 0'], ['1 1', '1', '1', 'I₃ = 1']], end: 'A **demultiplexer** does the reverse: one input goes to one of many outputs.' }),
      W(5, 'Compare the ECL, TTL and CMOS logic families. Which one is better?', 'ECL, TTL, CMOS-এর তুলনা; কোনটা ভালো?',
        'They differ in the transistors used and in the balance between speed and power.',
        'ECL = রেসিং কার, দ্রুত কিন্তু তেল খায়। CMOS = আধুনিক হাইব্রিড। "কোনটা ভালো" মানে উত্তর দাও **কোন কাজের জন্য**।',
        { u: 'Northern', tb: [['', 'ECL', 'TTL', 'CMOS'], ['Transistors', 'Bipolar, not saturated', 'Bipolar, saturated', 'MOSFET pairs (n and p)'], ['Speed', 'Fastest of the classic families', 'Medium', 'Slow in old parts, very fast in modern chips'], ['Static power', 'Highest', 'Medium', 'Almost zero'], ['Noise margin', 'Low', 'Medium', 'High'], ['Packing density', 'Low', 'Medium', 'Very high']], end: 'For most purposes **CMOS is better**: it has very low static power, high noise immunity and high density, so processors, memories and phones use it. ECL was chosen where speed mattered more than power.' })
    ],
    viva: [
      V('Which gates are universal, and why?', 'NAND and NOR, because AND, OR and NOT can all be built from either one alone.', 'এক ধরনের ইট দিয়েই পুরো বাড়ি।', ['Make a NOT gate from a NAND.', 'Join both inputs together: (A · A)′ = A′.']),
      V('What is the difference between combinational and sequential circuits?', 'In a combinational circuit the output depends only on the present inputs, e.g. an adder. In a sequential circuit it also depends on the past, stored in flip-flops, e.g. a counter.', 'ক্যালকুলেটর বনাম স্মৃতি।'),
      V('What is the difference between a latch and a flip-flop?', 'A latch is level-triggered; a flip-flop is edge-triggered.', 'দরজা খোলা যতক্ষণ, নাকি ঠিক খোলার মুহূর্তে।'),
      V("State De Morgan's theorems.", '(AB)′ = A′ + B′ and (A + B)′ = A′B′.', 'দাগ ভাঙো, চিহ্ন বদলাও।'),
      V('Why is Gray code used in a K-map?', 'Neighbouring codes differ in only one bit, so neighbouring cells can be combined and one variable removed.', 'পাশের ঘরে এক পা, এক বদল।'),
      V('How is a negative number represented in two\'s complement?', 'Invert all the bits and add 1. For example, −5 in 8 bits is 11111011. Addition and subtraction then use the same circuit, and zero has only one form.', 'উল্টাও, এক যোগ করো।', ['What is the range of n bits?', 'From −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1; for 8 bits, −128 to 127.']),
      V('What is the difference between synchronous and asynchronous counters?', 'In a synchronous counter all the flip-flops share one clock and change together. In a ripple counter each one is clocked by the previous one, so delays add up.', 'সবাই এক বাঁশিতে, নাকি একজন আরেকজনকে ঠেলে।'),
      V('What is the difference between an encoder and a decoder?', 'An encoder turns one of 2ⁿ active inputs into an n-bit code. A decoder does the reverse.', 'বোতাম থেকে কোড, কোড থেকে বাতি।')
    ] },

  { id: 'arch', icon: '🧮', title: { bn: 'Architecture ও Microprocessor', en: 'Architecture & Microprocessor' },
    map: ['ALU, registers, memory', 'Instruction cycle', '8086', 'I/O ports', 'Cache', 'Pipelining'],
    written: [
      W(10, 'With a diagram of the ALU, registers and memory, show step by step how a computer adds two numbers stored in memory.', 'ALU, register, memory-র ছবি এঁকে দেখাও কীভাবে দুটো সংখ্যা যোগ হয়।',
        'Suppose A is at address 100, B at 101, and the result goes to 102. The program is LOAD R1, 100; LOAD R2, 101; ADD R1, R2; STORE R1, 102. Each instruction goes through **fetch, decode and execute**.',
        'রান্নাঘর ভাবো: memory = ফ্রিজ, register = হাতের কাছে বাটি, ALU = চুলা, control unit = রাঁধুনি। চুলা সরাসরি ফ্রিজ থেকে নেয় না, আগে বাটিতে আসে।',
        { u: 'Daffodil', fig: GATE(600, 210, { M: [80, 105, 'MEMORY\n100: 25\n101: 17\n102: 42', 'key'], R1: [290, 50, 'R1 = 25', 'good'], R2: [290, 160, 'R2 = 17', 'good'], U: [450, 105, 'ALU  +', 'cur'], A: [550, 105, '42', 'good'] }, [['M', 'R1', 'LOAD'], ['M', 'R2', 'LOAD'], ['R1', 'U'], ['R2', 'U'], ['U', 'A']]), ls: ['Fetch: the program counter gives the address to the MAR, the instruction comes through the MDR into the instruction register, and the PC moves to the next instruction.', 'Decode: the control unit works out the operation and the operands.', 'LOAD R1, 100: address 100 goes to the MAR; 25 comes back through the MDR into R1.', 'LOAD R2, 101: in the same way, 17 is placed in R2.', 'ADD R1, R2: the control unit tells the ALU to add; the result 42 goes back to R1 and the flags are updated.', 'STORE R1, 102: 42 is sent through the MDR to address 102.'] }),
      W(5, 'Differentiate between the 8086 and 80286 microprocessors.', '8086 আর 80286-এর পার্থক্য লেখো।',
        'Both are 16-bit Intel processors. The 80286 adds memory management and protection.',
        'সবচেয়ে বড় কথা: 80286-এ **protected mode** এলো, তাই এক প্রোগ্রাম আরেকটার মেমরিতে হাত দিতে পারে না।',
        { u: 'LUSA', tb: [['', '8086', '80286'], ['Introduced', '1978', '1982'], ['Data bus', '16 bits', '16 bits'], ['Address bus', '20 bits', '24 bits'], ['Physical memory', '1 MB', '16 MB'], ['Virtual memory', 'No', 'Up to 1 GB per task'], ['Modes', 'Real mode only', 'Real and protected modes'], ['Memory management and protection', 'No', 'On the chip'], ['Multitasking support', 'No hardware support', 'Yes'], ['Transistors', 'About 29,000', 'About 134,000']] }),
      W(10, 'Explain the internal architecture of the 8086. Find the physical address for CS = 1234H and IP = 5678H.', '8086-এর ভেতরের গঠন; physical address বের করো।',
        'The 8086 has two units that work in parallel. The **Bus Interface Unit** (BIU) fetches instructions, computes addresses and keeps a 6-byte instruction queue. The **Execution Unit** (EU) decodes and executes instructions with the ALU and the general registers. Fetching while executing is an early form of **pipelining**.',
        'একজন বাজার করে, একজন রাঁধে; বাজার আগে থেকেই ছয় প্যাকেট জমা থাকে। Segment × 16 মানে হেক্সে শুধু শেষে একটা শূন্য বসানো।',
        { tb: [['Group', 'Registers'], ['General', 'AX, BX, CX, DX (each also as two 8-bit halves)'], ['Pointer and index', 'SP, BP, SI, DI'], ['Segment', 'CS, DS, SS, ES'], ['Instruction pointer', 'IP'], ['Flags', '6 status (CF, PF, AF, ZF, SF, OF) and 3 control (TF, IF, DF)']], end: 'Physical address = segment × 10H + offset = 12340H + 5678H = **179B8H**. Segments let 16-bit registers reach a 20-bit (1 MB) address space, 64 KB at a time.' }),
      W(5, 'Differentiate between programmable and non-programmable I/O ports. Describe the 8255.', 'Programmable আর non-programmable I/O port-এর পার্থক্য; 8255 কী?',
        'The function of a **non-programmable** port is fixed by its wiring. The function of a **programmable** port is set by software, by writing a control word.',
        'শুধু ফ্যানের সুইচ, নাকি এমন সুইচ যার কাজ পরে বদলানো যায়।',
        { u: 'LUSA', tb: [['', 'Non-programmable', 'Programmable'], ['Direction', 'Fixed as input or output', 'Chosen by a control word'], ['Example', '74LS244 buffer (input), 74LS373 latch (output)', 'Intel 8255 PPI'], ['Flexibility', 'Low', 'High'], ['Cost and complexity', 'Low', 'Higher']], end: 'The **8255** has three 8-bit ports, A, B and C. Mode 0 is simple I/O, mode 1 is I/O with handshaking, and mode 2 is bidirectional on port A. The bit set/reset mode changes single bits of port C.' }),
      W(10, 'Why is cache memory used? A 64 KB direct-mapped cache has 64-byte blocks and 32-bit addresses. Find the tag, index and offset bits. If the hit rate is 95%, the hit time 2 ns and the miss penalty 100 ns, find the average access time.', 'Cache কেন? Tag, index, offset বের করো; গড় access time কত?',
        'The CPU is much faster than main memory. A cache keeps recently used data close to the CPU and works because of **locality of reference**: temporal (used again soon) and spatial (neighbours used soon).',
        'লাইব্রেরি দূরে, তাই যে বই বারবার লাগে সেগুলো টেবিলে রাখো।',
        { ls: ['Offset: 64 bytes = 2⁶, so 6 bits.', 'Number of lines: 64 KB / 64 B = 1024 = 2¹⁰, so the index has 10 bits.', 'Tag: 32 − 10 − 6 = 16 bits.', 'Average access time = hit time + miss rate × miss penalty = 2 + 0.05 × 100 = 7 ns.'], tb: [['Mapping', 'A block can go', 'Feature'], ['Direct', 'In exactly one line', 'Simple, more conflict misses'], ['Fully associative', 'In any line', 'Fewest conflicts, costly search'], ['Set-associative', 'In any line of one set', 'A compromise; the most common']] }),
      W(5, 'What is pipelining? Find the speed-up for 100 instructions in a 5-stage pipeline. What are hazards?', 'Pipelining কী? ১০০ instruction-এ speed-up কত? Hazard কী?',
        'Pipelining overlaps the execution of instructions by dividing the work into stages, such as IF, ID, EX, MEM and WB. Without it, 100 × 5 = 500 cycles are needed. With it, k + (n − 1) = 5 + 99 = **104 cycles**. Speed-up = 500 / 104 ≈ **4.81**.',
        'কাপড় ধোয়া, শুকানো, ইস্ত্রি: প্রথম দফা শুকাতে দিয়েই দ্বিতীয় দফা ধোয়া শুরু।',
        { tb: [['Hazard', 'Cause', 'Remedy'], ['Structural', 'Two instructions need the same hardware', 'Separate units, e.g. split cache'], ['Data', 'An instruction needs a result that is not ready', 'Forwarding, stalls'], ['Control', 'The branch target is not yet known', 'Branch prediction']] }),
      W(5, 'Compare RISC and CISC, and the Von Neumann and Harvard architectures.', 'RISC-CISC আর Von Neumann-Harvard-এর তুলনা।',
        'RISC and CISC describe the style of the instruction set; Von Neumann and Harvard describe the organisation of memory.',
        'RISC = ছোট ছোট সহজ আদেশ, অনেকগুলো। CISC = এক আদেশে বড় কাজ। Harvard = কোড আর ডেটার আলাদা রাস্তা।',
        { tb: [['', 'RISC', 'CISC'], ['Instructions', 'Few, simple, fixed length', 'Many, complex, variable length'], ['Memory access', 'Only load and store', 'Many instructions'], ['Registers', 'Many', 'Fewer'], ['Example', 'ARM, RISC-V', 'x86']], end: '**Von Neumann:** one memory and bus for both code and data; simpler, but the shared bus is a bottleneck. **Harvard:** separate memories and buses, so an instruction and data can be fetched at the same time; used in many microcontrollers.' })
    ],
    viva: [
      V('What is the difference between a microprocessor and a microcontroller?', 'A microprocessor is only a CPU and needs external memory and I/O. A microcontroller has the CPU, memory and I/O on one chip and is used in embedded systems.', 'শুধু মস্তিষ্ক, নাকি হাত-পা-সহ ছোট রোবট।'),
      V('What is an interrupt?', 'A signal that makes the CPU pause the current program, save its state, run an interrupt service routine and then return.', 'পড়ার মাঝে কলিং বেল।', ['How is it better than polling?', 'In polling the CPU keeps asking the device. With interrupts it works on something else until it is called.']),
      V('Name some addressing modes of the 8086.', 'Immediate, register, direct, register indirect, based, indexed and based-indexed.', 'হাতে দিলাম, বাটিতে আছে, ঠিকানা দিলাম, ঠিকানার ঠিকানা দিলাম।'),
      V('What is the role of the stack pointer?', 'It holds the address of the top of the stack. PUSH, POP, CALL and RET use it to save and restore data and return addresses.', 'গাদার ওপরের থালাটা কোথায়।'),
      V('What is the difference between memory-mapped and isolated I/O?', 'In memory-mapped I/O, devices share the memory address space and use normal load and store instructions. In isolated I/O, there is a separate space reached by special instructions such as IN and OUT.', 'একই রাস্তায় বাড়ির নম্বর, নাকি আলাদা রাস্তা।'),
      V('What are the three system buses?', 'The address bus carries the location, the data bus carries the value, and the control bus carries signals such as read and write.', 'কোথায়, কী, আর কী করব।', ['Which of them is one-directional?', 'The address bus normally goes one way, from the CPU to memory and devices.']),
      V('What is the difference between little-endian and big-endian?', 'Little-endian stores the least significant byte at the lowest address; big-endian stores the most significant byte there. The 8086 is little-endian.', '১২৩৪ লেখার সময় আগে ৩৪, নাকি আগে ১২।'),
      V('What limits the speed-up from adding more processors?', "Amdahl's law: the part that must run serially. If 10% is serial, the speed-up can never exceed 10.", 'নয়জনে রান্না ভাগ করা যায়, কিন্তু ভাত ফুটতে যতক্ষণ লাগে ততক্ষণই।')
    ] },

  { id: 'db', icon: '🗃️', title: { bn: 'Database (লিখিতের বাছাই)', en: 'Database (Written Picks)' }, more: true,
    map: ['DDL, DML', 'WHERE, GROUP BY, HAVING', 'Keys', 'n-th highest salary', 'SQL injection', '3NF', 'File organisation'],
    written: [
      W(10, 'What is SQL injection? Show an example and explain how to prevent it.', 'SQL injection কী? উদাহরণ দাও, ঠেকানোর উপায় লেখো।',
        'SQL injection is an attack in which input typed by a user becomes part of the SQL command. It happens when a program builds a query by **joining strings**. For the query `"SELECT * FROM users WHERE name = \'" + name + "\'"`, the input `\' OR \'1\'=\'1` makes the condition always true, so every row is returned.',
        'ফরমে "নাম" লেখার ঘরে কেউ **আদেশ** লিখে দিল, আর অফিসার সেটা পালন করে ফেলল। Parameter মানে: ঘরে যা-ই লেখো, সেটা শুধু নাম হিসেবেই পড়া হবে।',
        { u: 'Daffodil', ls: ['Use parameterised queries (prepared statements). This is the main defence, because the input is sent as data and is never parsed as SQL.', 'Validate input: check type, length and allowed values.', 'Give the application account only the rights it needs (least privilege).', 'Do not show database errors to users; write them to a log.', 'Store passwords as salted hashes, to limit the damage if data leaks.'], end: 'Safe version in Java: `PreparedStatement ps = con.prepareStatement("SELECT * FROM users WHERE name = ?"); ps.setString(1, name);` In PHP, use PDO with `prepare` and `execute`.',
          sql: `CREATE TABLE users (id INT, name TEXT);
INSERT INTO users VALUES (1, 'rafi'), (2, 'sumi'), (3, 'admin');
SELECT * FROM users WHERE name = '' OR '1'='1';`, rs: [['id', 'name'], ['1', 'rafi'], ['2', 'sumi'], ['3', 'admin']] }),
      W(10, 'Create department and employee tables with primary and foreign keys. Update a department id so that the change reaches the employees, and explain what happens when a referenced row is deleted.', 'Primary ও foreign key দিয়ে দুই টেবিল বানাও; department id বদলালে employee-তেও যেন বদলায়।',
        'A **primary key** identifies each row: unique and not null. A **foreign key** must match a key value in the parent table or be null; this rule is **referential integrity**. `ON UPDATE CASCADE` passes the change on to the child rows. `ON DELETE RESTRICT` refuses to delete a department that still has employees.',
        'অভিভাবক আর সন্তান: বাবার নাম বদলালে সন্তানের কাগজেও বদলাবে (CASCADE), আর সন্তান থাকতে বাবাকে মোছা যাবে না (RESTRICT)।',
        { u: 'Daffodil', sql: `CREATE TABLE department (
  id   INT PRIMARY KEY,
  name VARCHAR(40) NOT NULL
);
CREATE TABLE employee (
  id      INT PRIMARY KEY,
  name    VARCHAR(40) NOT NULL,
  dept_id INT,
  FOREIGN KEY (dept_id) REFERENCES department(id)
    ON UPDATE CASCADE ON DELETE RESTRICT
);
INSERT INTO department VALUES (1, 'CSE'), (2, 'EEE');
INSERT INTO employee VALUES (10, 'Rafi', 1), (11, 'Sumi', 2);
UPDATE department SET id = 5 WHERE id = 1;
SELECT e.name, e.dept_id, d.name AS dept
FROM employee e JOIN department d ON d.id = e.dept_id
ORDER BY e.id;`, rs: [['name', 'dept_id', 'dept'], ['Rafi', '5', 'CSE'], ['Sumi', '2', 'EEE']], end: 'Other actions: `CASCADE` on delete removes the children as well, and `SET NULL` empties their foreign key. Oracle does not support ON UPDATE CASCADE.' }),
      W(5, 'Write SQL queries to find the second and the third highest salary.', 'দ্বিতীয় ও তৃতীয় সর্বোচ্চ বেতন বের করো।',
        'Use `DISTINCT` (or `DENSE_RANK`), because two people may share the highest salary. The window-function version works for any n.',
        'প্রথম হওয়া দুজন থাকলে তৃতীয় সারির লোকটাই আসলে **দ্বিতীয়** সর্বোচ্চ। DISTINCT না দিলে এখানেই ভুল হয়।',
        { sql: `CREATE TABLE emp (name TEXT, salary INT);
INSERT INTO emp VALUES ('A', 90), ('B', 90), ('C', 80), ('D', 70), ('E', 60);
-- second highest: SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp);
SELECT r AS n, name, salary
FROM (SELECT name, salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS r FROM emp) t
WHERE r IN (2, 3)
ORDER BY r;`, rs: [['n', 'name', 'salary'], ['2', 'C', '80'], ['3', 'D', '70']], end: 'In MySQL or PostgreSQL the third highest is also `SELECT DISTINCT salary FROM emp ORDER BY salary DESC LIMIT 1 OFFSET 2;`' }),
      W(5, 'Create a student table, insert four rows, and list the departments whose average CGPA among students from Patuakhali or Barishal is above 3.25.', 'টেবিল বানাও, ডেটা ঢোকাও, তারপর WHERE, GROUP BY, HAVING একসাথে ব্যবহার করো।',
        '`WHERE` filters rows before grouping; `HAVING` filters groups after it. The logical order is FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY.',
        'WHERE = গেটে কে ঢুকবে। HAVING = ভেতরে দল বানানোর পর কোন দল থাকবে।',
        { u: 'Hamdard, Northern, ZHSUST', sql: `CREATE TABLE student (id INT PRIMARY KEY, name VARCHAR(30), dept VARCHAR(10), district VARCHAR(20), cgpa DECIMAL(3,2));
INSERT INTO student VALUES
  (1, 'Nila',  'CSE', 'Patuakhali', 3.80),
  (2, 'Tuhin', 'CSE', 'Barishal',   3.40),
  (3, 'Mitu',  'EEE', 'Patuakhali', 3.10),
  (4, 'Sami',  'EEE', 'Dhaka',      3.90);
SELECT dept, COUNT(*) AS students, AVG(cgpa) AS avg_cgpa
FROM student
WHERE district IN ('Patuakhali', 'Barishal')
GROUP BY dept
HAVING AVG(cgpa) > 3.25
ORDER BY avg_cgpa DESC;`, rs: [['dept', 'students', 'avg_cgpa'], ['CSE', '2', '3.6']] }),
      W(5, 'What is index-sequential file organisation? Compare it with sequential and direct organisation.', 'Index-sequential file organisation কী? অন্যগুলোর সাথে তুলনা।',
        'In an **index-sequential file** (ISAM), records are stored in the order of a key, and an index holds the key and address of each block. A record is found by searching the index and then reading one block, while the whole file can still be read in order. New records go to an overflow area, so the file must be reorganised from time to time.',
        'অভিধান: শব্দ ক্রমে সাজানো, আর পাশে কাটা "ক, খ, গ" চিহ্ন।',
        { u: 'LUSA', tb: [['', 'Sequential', 'Index-sequential', 'Direct (hashed)'], ['Reading all in order', 'Best', 'Good', 'Poor'], ['Finding one record', 'Slow', 'Fast', 'Fastest'], ['Range of keys', 'Good', 'Good', 'Poor'], ['Example use', 'Payroll', 'Bank accounts', 'Seat booking lookup']] })
    ],
    viva: [
      V('What is the third normal form?', 'A table is in 3NF if it is in 2NF and no non-key attribute depends on another non-key attribute, i.e. there is no transitive dependency. For example, in student(id, dept_id, dept_name), dept_name depends on dept_id, so it belongs in a separate table.', '"The key, the whole key, and nothing but the key."', ['How is BCNF stricter?', 'In BCNF the left side of every non-trivial functional dependency must be a superkey, with no exception for prime attributes.'], 'BAU'),
      V('What is the difference between DELETE, TRUNCATE and DROP?', 'DELETE removes chosen rows and can be rolled back. TRUNCATE removes all rows quickly and keeps the table. DROP removes the table itself.', 'কিছু পাতা ছেঁড়া, সব লেখা মোছা, খাতাটাই ফেলা।'),
      V('What are the ACID properties?', 'Atomicity, consistency, isolation and durability. Together they make transactions reliable.', 'টাকা পাঠানো: পুরোটা হবে, নয়তো কিছুই না।'),
      V('What is the difference between a primary key and a unique key?', 'A table has only one primary key and it cannot be null. It can have several unique keys, and in most systems these allow nulls.', 'রোল নম্বর একটাই, ফোন আর ইমেইলও আলাদা আলাদা।'),
      V('Why does an index make searching faster?', 'It is usually a B+ tree, so a search reads O(log n) pages instead of the whole table. The price is extra space and slower inserts and updates.', 'বইয়ের শেষের নির্ঘণ্ট।')
    ] },

  { id: 'quick', icon: '⚡', title: { bn: 'এক লাইনের প্রশ্ন', en: 'One-Line Questions' }, quick: true,
    map: ['C, C++, Java, JavaScript', 'Graph and logic', 'OS, network', 'Signals, graphics', 'Quick arithmetic'],
    written: [],
    viva: [
      V("What does printf(\"%d\", sizeof('A')) print in C and in C++?", "In C it prints 4 (with a 4-byte int), because a character constant has type int. In C++ it prints 1, because its type is char. Strictly, the format should be %zu.", "একই লেখা, দুই ভাষায় দুই উত্তর: C-তে `'A'` আসলে int।", null, 'BAU'),
      V('What is a dangling pointer?', 'A pointer that still holds the address of memory that has been freed or has gone out of scope. Using it is undefined behaviour. Set the pointer to NULL after free.', 'বাড়ি ভেঙে গেছে, হাতে পুরোনো ঠিকানা।', null, 'BAU'),
      V('int x = 10; x = x ^ (1 << 1); What is x?', '8. 1 << 1 is 2 (0010); 10 is 1010; and 1010 XOR 0010 = 1000, which is 8. XOR with 1 << k flips bit k.', 'বিট ১ ছিল ১, উল্টে ০ হলো: ১০ − ২ = ৮।', null, 'BAU'),
      V('In Java, int x = 5; System.out.println(x++ + ++x); What is printed?', '12. Java evaluates from left to right: x++ gives 5 and x becomes 6; ++x makes it 7 and gives 7; 5 + 7 = 12.', 'Java-তে উত্তর নিশ্চিত ১২; C বা C++-এ একই লেখা **undefined behaviour**। এই পার্থক্যটা বললে বাড়তি নম্বর।', null, 'BAU'),
      V('What is the difference between == and === in JavaScript?', '== compares after converting types, so 5 == "5" is true. === compares value and type without conversion, so 5 === "5" is false. Prefer ===.', '=== কড়া পরীক্ষক।', null, 'BAU'),
      V('What is the difference between malloc() and calloc()?', 'malloc(size) allocates one block and leaves it uninitialised. calloc(n, size) allocates space for n items and sets all bytes to zero.', 'calloc-এর c = clear ভাবো।', null, 'BAU'),
      V('Which data structure does BFS use, and which does DFS use?', 'BFS uses a queue. DFS uses a stack, or recursion.', 'B-Q, D-S।', null, 'BAU'),
      V('State the pigeonhole principle.', 'If n + 1 or more objects are placed in n boxes, at least one box contains two or more. In general, with N objects some box has at least ⌈N/n⌉.', '১৩ জন, ১২ মাস।', null, 'BAU'),
      V("State Euler's formula for planar graphs.", 'For a connected planar graph, V − E + F = 2, where F counts the outer region too.', 'ত্রিভুজে মেলাও: ৩ − ৩ + ২ = ২।', null, 'BAU'),
      V('Which algorithm handles negative edges and detects negative cycles?', 'Bellman–Ford. It relaxes all the edges V − 1 times; if any edge can still be relaxed, there is a negative cycle reachable from the source. Time O(VE).', 'এক দফা বেশি চালিয়ে দেখো, তখনো কমে?', null, 'BAU'),
      V('Which algorithms find a minimum spanning tree?', "Kruskal's and Prim's algorithms (also Borůvka's).", 'K = সস্তা তার আগে, P = এক জায়গা থেকে ছড়ানো।', null, 'BAU'),
      V('What is a bipartite graph?', 'A graph whose vertices can be divided into two sets such that every edge joins one set to the other. Equivalently, it has no odd cycle.', 'ছাত্র আর কোর্স, নিজেদের মধ্যে দাগ নেই।', null, 'BAU'),
      V('State the handshaking lemma.', 'The sum of the degrees of all vertices in an undirected graph is twice the number of edges.', 'প্রতি হ্যান্ডশেকে দুই হাত।', null, 'BAU'),
      V('How many edges does a tree with n vertices have?', 'n − 1.', 'একজন বাদে সবার একজন করে অভিভাবক।', null, 'BAU'),
      V('Which traversal of a BST gives the keys in sorted order?', 'Inorder traversal: left, root, right.', 'In-order = in order।', null, 'BAU'),
      V('Rewrite (p ∨ q) → r using only negation and conjunction.', '(p ∨ q) → r ≡ ¬((p ∨ q) ∧ ¬r) ≡ ¬(¬(¬p ∧ ¬q) ∧ ¬r).', 'দুটো সূত্র: p → q ≡ ¬(p ∧ ¬q), আর p ∨ q ≡ ¬(¬p ∧ ¬q)।', null, 'BAU'),
      V('What is the worst-case time complexity of binary search?', 'O(log n). The best case is O(1).', '১০ লাখেও মাত্র ২০ ধাপ।', null, 'BAU'),
      V('What are granular (quantisation) noise and slope-overload error?', 'In delta modulation, slope overload occurs when the signal rises faster than the fixed step can follow. Granular noise occurs when the signal is almost flat and the output jumps up and down by one step. A larger step reduces the first and increases the second; adaptive delta modulation changes the step.', 'সিঁড়ি খুব ছোট হলে পাহাড়ে পিছিয়ে পড়ো, খুব বড় হলে সমতলে লাফাও।', null, 'LUSA'),
      V('What are a window and a viewport in computer graphics?', 'A window is the part of the world that is selected for display, in world coordinates. A viewport is the area of the screen where it is shown, in device coordinates. The window-to-viewport transformation maps one to the other.', 'ক্যামেরা **কী** দেখছে, আর দেয়ালের **কোথায়** ছবিটা টাঙানো।', null, 'LUSA'),
      V('What is data compression?', 'Reducing the number of bits needed to represent data. Lossless compression restores the exact data (Huffman, LZW, ZIP, PNG); lossy compression drops less important detail (JPEG, MP3).', 'লেখা হলে lossless, ছবি-গান হলে lossy চলে।', null, 'LUSA'),
      V('A car goes from A to B at 60 mph in 40 minutes and returns at 40 mph. What is the distance from A to B, and the average speed for the round trip?', 'Distance = 60 × 40/60 = 40 miles. The return takes 1 hour, so the average speed = 80 miles / (5/3 hours) = 48 mph.', 'ফেরার গতি দূরত্বের জন্য লাগে না, ওটা ফাঁদ। গড় ৫০ নয়, ৪৮: 2ab/(a + b)।', null, 'Northern'),
      V('What is the difference between a compiler and an interpreter?', 'A compiler translates the whole program before it runs. An interpreter translates and runs it step by step. Java and Python use both ideas: bytecode and a virtual machine.', 'পুরো বই অনুবাদ, নাকি পাশে বসা দোভাষী।')
    ] },

  { id: 'gk', icon: '🌾', title: { bn: 'গবেষণা, কৃষি ও সাধারণ জ্ঞান', en: 'Research, Agriculture & General Knowledge' }, quick: true, dated: true,
    map: ['Publishing terms', 'Agriculture and climate', 'Bangladesh', 'The university you apply to', 'Technology in agriculture'],
    written: [],
    viva: [
      V('What is a DOI?', 'A Digital Object Identifier: a permanent identifier for a document such as a journal article, e.g. 10.xxxx/abcd. It still works if the web page moves.', 'গবেষণাপত্রের জাতীয় পরিচয়পত্র নম্বর।', null, 'BAU'),
      V("How is a journal's Impact Factor calculated?", 'Impact Factor for year Y = citations received in Y by items published in Y − 1 and Y − 2, divided by the number of citable items published in those two years. For example, 600 citations to 200 articles gives 3.0.', 'গত দুই বছরের প্রতিটি লেখা গড়ে কতবার উদ্ধৃত হলো।', ['What is the h-index?', 'A researcher has index h if h of their papers have been cited at least h times each.'], 'BAU'),
      V('What is the difference between Scopus, Web of Science and Google Scholar?', 'Scopus (Elsevier) and Web of Science (Clarivate) are curated citation databases with selected journals. Google Scholar is free and broad but not curated. The Impact Factor comes from Web of Science data; CiteScore comes from Scopus.', 'বাছাই করা তালিকা বনাম খোলা তালিকা।'),
      V('What do the quartiles Q1 to Q4 mean?', 'Journals in a subject are ranked by a metric and divided into four equal groups. Q1 is the top 25%.', 'ক্লাসের প্রথম চার ভাগের এক ভাগ।'),
      V('What is plagiarism?', "Using another person's words, ideas or data without proper credit. It includes copying text with small changes and reusing your own published work without citing it.", 'কৃতিত্ব না দিয়ে নেওয়া।'),
      V('What is the difference between ISSN and ISBN?', 'ISSN identifies a serial such as a journal. ISBN identifies a book.', 'S = serial, B = book।'),
      V('Name three greenhouse gases.', 'Carbon dioxide (CO₂), methane (CH₄) and nitrous oxide (N₂O). Water vapour and ozone are also greenhouse gases.', 'জলমগ্ন ধানক্ষেত থেকে methane বের হয়, কৃষি বিশ্ববিদ্যালয়ে এটা বলতে পারলে ভালো।', null, 'BAU'),
      V('Who is called the Father of the Green Revolution?', 'Norman Borlaug, an American agronomist who developed high-yielding, disease-resistant wheat. He received the Nobel Peace Prize in 1970.', 'গম, মেক্সিকো, শান্তিতে নোবেল।', null, 'BAU'),
      V("What is the contribution of agriculture to Bangladesh's GDP?", 'About 11%. The provisional estimate of the Bangladesh Bureau of Statistics for FY2025–26 is 10.93%, down from 11.03% the year before. The sector still employs a much larger share of workers.', '"প্রায় ১১ শতাংশ, কমছে, কিন্তু কর্মসংস্থানে অনেক বড়।" পরীক্ষার আগে BBS-এর নতুন সংখ্যাটা দেখে নিও।', null, 'BAU'),
      V('Name three martyrs of the July 2024 uprising.', 'Abu Sayed (Begum Rokeya University, Rangpur), Wasim Akram (Chattogram College) and Mir Mahfuzur Rahman Mugdho (Bangladesh University of Professionals).', 'আবু সাঈদ ও ওয়াসিম আকরাম ১৬ জুলাই, মীর মুগ্ধ ১৮ জুলাই ২০২৪। শ্রদ্ধার সাথে পুরো নাম লেখো।', null, 'BAU'),
      V('When was Bangladesh Agricultural University established?', 'In 1961, in Mymensingh. The ordinance was issued on 18 August 1961, and the first vice-chancellor took office on 2 September 1961.', 'যে বিশ্ববিদ্যালয়ে পরীক্ষা, তার প্রতিষ্ঠার সাল, অবস্থান, অনুষদ আগে দেখে যাও।', null, 'BAU'),
      V('What do you know about Patuakhali Science and Technology University (PSTU)?', 'It is a public university at Dumki, Patuakhali, with a second campus at Babuganj, Barishal. It grew out of Patuakhali Agricultural College, which began in 1972 as a private college. The University Act was passed on 12 July 2001. It has faculties in agriculture, computer science and engineering, business, fisheries, veterinary science, environment and disaster management, nutrition, and land administration, among others.', 'প্রতিষ্ঠার তারিখ একেক জায়গায় একেক রকম: ৮ জুলাই ২০০০ (গেজেট), ১২ জুলাই ২০০১ (আইন), ২৬ ফেব্রুয়ারি ২০০২ (প্রজ্ঞাপন, বিশ্ববিদ্যালয়ের নিজের ওয়েবসাইটে)। উপাচার্য ও ডিনের নাম পরীক্ষার আগের দিন pstu.ac.bd থেকে দেখে নিও।'),
      V('Write what you know about this university.', 'Prepare five sentences: when and how it was founded; where it is; its faculties and your department; one strength, such as a research field or the region it serves; and what you would contribute.', 'শেষ বাক্যটা নিজের কথা: "আমি এখানে ___ পড়াতে ও ___ নিয়ে গবেষণা করতে চাই।"', null, 'Northern'),
      V('Name some national agricultural research institutes of Bangladesh.', 'BRRI (rice) and BARI (other crops) in Gazipur, BINA (nuclear agriculture) in Mymensingh, BJRI (jute) in Dhaka, and BARC, which coordinates them.', 'R = rice, A = agriculture, J = jute, N = nuclear।'),
      V('How can information technology help agriculture in Bangladesh?', 'Disease detection from leaf images, yield prediction, weather and salinity alerts by phone, IoT sensors for irrigation, drones for field monitoring, and online markets that connect farmers with buyers.', 'উপকূলে **লবণাক্ততা ও ঘূর্ণিঝড়**, এই স্থানীয় সমস্যাটা টানলে উত্তর আলাদা হয়ে যায়।', ['What is precision agriculture?', 'Managing each part of a field according to its own needs, using data from sensors, GPS and images, to save water and fertiliser.']),
      V('What is the difference between climate and weather?', 'Weather is the state of the atmosphere over hours or days. Climate is the average pattern over a long period, usually 30 years.', 'আজকের মেজাজ, আর স্বভাব।'),
      V('What are the SDGs?', 'The 17 Sustainable Development Goals adopted by the United Nations in 2015, to be reached by 2030. Goal 2 is Zero Hunger and Goal 4 is Quality Education.', '২ আর ৪ মনে রাখো: ক্ষুধা আর শিক্ষা।')
    ] });

  // ভাইভা বোর্ড সবার শেষে
  L.push(L.splice(L.findIndex(s => s.id === 'board'), 1)[0]);

  // ═══════════ আগে লেখা প্রশ্নের মধ্যে যেগুলো তালিকাতেও আছে ═══════════
  const tag = (id, kind, start, u) => { const q = of(id)[kind].find(x => x.q.startsWith(start)); if (!q) throw new Error('tag: ' + id + ' ' + start); q.u = u; };
  tag('ds', 'written', 'What is a binary heap', 'Hamdard');
  tag('graph', 'viva', 'What is the difference between a tree and a graph', 'LUSA');
  tag('se', 'written', 'Distinguish between functional', 'Green');
  tag('algo', 'viva', 'What is the time complexity', 'LUSA');

  // বারবার আসা টপিক: ৮টি পরীক্ষার স্মৃতি-তালিকা গুনে [নাম, কোন কোনটিতে, কোথায় পড়বে, কী এসেছিল]
  const P = { g: 'Green', h: 'Hamdard', l: 'LUSA', n1: 'Northern (1)', n2: 'Northern (2)', d: 'Daffodil', z: 'ZHSUST', b: 'BAU' };
  const H = (bn, en, papers, to, what) => ({ t: { bn, en }, p: papers.split(' ').map(k => P[k]), to, what });
  window.LECT_PAPERS = Object.values(P);
  window.LECT_HOT = [
    H('Networking', 'Networking', 'g h l n1 n2 z b', ['net'], 'Subnetting, OSI layers, IPv4 vs IPv6, ciphers, digital signature'),
    H('Tree ও heap', 'Trees and heaps', 'g h l n1 n2 b', ['ds', 'graph'], 'Traversal, BST insertion, min-heap and max-heap, graph vs tree'),
    H('Machine Learning ও AI', 'Machine learning and AI', 'g h l n1 n2 z', ['ai'], 'Overfitting, supervised vs unsupervised, GAN, gradient descent, heuristic search'),
    H('Database ও SQL', 'Database and SQL', 'h l n2 d z b', ['db'], 'INSERT, WHERE, foreign key, SQL injection, 3NF'),
    H('DLD, architecture ও microprocessor', 'DLD, architecture and microprocessor', 'h l n1 n2 d z', ['dld', 'arch'], 'Logic circuit, multiplexer, ECL/TTL/CMOS, 8086 vs 80286, ALU steps'),
    H('Operating System', 'Operating systems', 'h l n1 n2 b', ['os'], 'SJF, paging, semaphore, thrashing, multiprogramming'),
    H('হাতে কোড লেখা', 'Writing code by hand', 'n1 n2 d z b', ['code', 'c'], 'Prime, palindrome, permutation, Hanoi, reverse array, output tracing'),
    H('Automata', 'Automata', 'h n1 n2 z', ['toc'], 'DFA, NFA transition table, parse tree'),
    H('Linked list', 'Linked list', 'g l d', ['ds'], 'Insert, delete and update at the start, middle and end'),
    H('Discrete Math ও probability', 'Discrete math and probability', 'n1 d b', ['dm', 'quick'], 'Induction, handshaking lemma, pigeonhole, planar graph, probability'),
    H('Software Engineering', 'Software engineering', 'g h d', ['se'], 'Functional vs non-functional requirements, loop testing'),
    H('OOP', 'OOP', 'h l', ['oop'], 'Advantages of OOP, inheritance, overriding'),
    H('বিশ্ববিদ্যালয় ও সাধারণ জ্ঞান', 'The university and general knowledge', 'n1 b', ['gk'], 'About the university, agriculture, DOI, Impact Factor')
  ];
})();
