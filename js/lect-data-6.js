/* 🎓 লেকচারার প্রস্তুতি — অংশ ৬: Compiler, Numerical Methods, Computer Graphics, Cloud/Blockchain/IoT;
   আর আগের বিষয়ে CRC, Hamming code, B+ tree, LCS, N-Queens */
(function () {
  'use strict';
  const W = (m, q, b, a, x, o = {}) => ({ m, q, b, a, x, ...o });
  const V = (q, a, x, f) => ({ q, a, x, f });
  const L = window.LECT, of = id => L.find(s => s.id === id);
  const before = (id, s) => L.splice(L.findIndex(x => x.id === id), 0, s);

  // ═══════════ Networking: ভুল ধরা ও ঠিক করা ═══════════
  of('net').map.push('CRC, Hamming code');
  of('net').written.push(
    W(10, 'Explain CRC error detection. Find the transmitted frame for the data 1101011011 with the generator 10011, and show how the receiver checks it.', 'CRC কী? ডেটা 1101011011, generator 10011 হলে কোন frame যাবে? গ্রাহক কীভাবে যাচাই করে?',
      'CRC treats the bits as a polynomial with coefficients 0 and 1. The sender appends r zero bits, where r is the degree of the generator, divides by the generator with **XOR instead of subtraction**, and sends the data followed by the r-bit remainder. Here r = 4 and the remainder is **1110**.',
      'সাধারণ ভাগই, শুধু বিয়োগের জায়গায় XOR, হাতে কিছু থাকে না। ভাগশেষটা ডেটার লেজে জুড়ে দিলে পুরোটা নিঃশেষে ভাগ যায়। পথে এক বিট বদলালে আর যায় না।',
      { ls: ['Generator 10011 = x⁴ + x + 1, so r = 4.', 'Append four zeros: 11010110110000.', 'Divide by 10011 using XOR. The remainder is 1110.', 'Transmitted frame: 1101011011 1110.', 'The receiver divides the whole frame by 10011. A remainder of 0000 means that no error was detected; any other remainder means that the frame is damaged.'],
        prog: `#include <iostream>
#include <string>
std::string remainder(std::string bits, const std::string &gen) {
    for (std::size_t i = 0; i + gen.size() <= bits.size(); i++)
        if (bits[i] == '1')
            for (std::size_t j = 0; j < gen.size(); j++)
                bits[i + j] = bits[i + j] == gen[j] ? '0' : '1';   // XOR
    return bits.substr(bits.size() - gen.size() + 1);
}
int main() {
    std::string data = "1101011011", gen = "10011";
    std::string crc = remainder(data + "0000", gen);
    std::string frame = data + crc;
    std::cout << "CRC " << crc << ", frame " << frame << '\\n';
    std::cout << "receiver: " << remainder(frame, gen) << '\\n';
    frame[3] = frame[3] == '1' ? '0' : '1';        // one bit is damaged
    std::cout << "damaged: " << remainder(frame, gen) << '\\n';
}`, out: 'CRC 1110, frame 11010110111110\nreceiver: 0000\ndamaged: 0111',
        end: 'A good generator of degree r detects all single-bit errors and all burst errors of length r or less. CRC only **detects** errors; the frame is then sent again.' }),
    W(10, 'What is a Hamming code? Encode the data 1011 with even parity, and show how an error in bit 5 is found and corrected.', 'Hamming code কী? 1011 encode করো; ৫ নম্বর বিটে ভুল হলে কীভাবে ধরা ও ঠিক করা যায়?',
      'A Hamming code puts parity bits at the positions that are powers of two (1, 2, 4, …) and data bits at the others. For m data bits, r parity bits are needed, where **2^r ≥ m + r + 1**. For m = 4, r = 3, which gives the (7, 4) code.',
      'প্রতিটি parity বিট কয়েকজনের পাহারাদার। কোন কোন পাহারাদার নালিশ করল সেটা যোগ করলেই ভুল বিটের **ঠিকানা** পাওয়া যায়।',
      { tb: [['Position', '1', '2', '3', '4', '5', '6', '7'], ['Bit', 'p1', 'p2', 'd1', 'p4', 'd2', 'd3', 'd4'], ['Value', '0', '1', '1', '0', '0', '1', '1']],
        ls: ['p1 checks positions 1, 3, 5, 7: 1 ⊕ 0 ⊕ 1 = 0.', 'p2 checks positions 2, 3, 6, 7: 1 ⊕ 1 ⊕ 1 = 1.', 'p4 checks positions 4, 5, 6, 7: 0 ⊕ 1 ⊕ 1 = 0. The codeword is **0110011**.', 'Suppose that 0110111 is received. Check 1 (positions 1, 3, 5, 7) has odd parity and fails, check 2 passes, and check 4 fails.', 'The syndrome is 4 + 1 = 5, so bit 5 is wrong. Flip it to get 0110011.'],
        prog: `#include <stdio.h>
int parity(const int c[], int p) {        /* XOR of the positions that p checks */
    int x = 0;
    for (int i = 1; i <= 7; i++) if (i & p) x ^= c[i];
    return x;
}
int main() {
    int c[8] = {0, 0, 0, 1, 0, 0, 1, 1};  /* data 1011 at positions 3, 5, 6, 7 */
    for (int p = 1; p <= 4; p *= 2) c[p] = parity(c, p);
    printf("codeword ");
    for (int i = 1; i <= 7; i++) printf("%d", c[i]);
    c[5] ^= 1;                            /* an error on the way */
    int syndrome = 0;
    for (int p = 1; p <= 4; p *= 2) if (parity(c, p)) syndrome += p;
    printf("\\nerror at bit %d\\n", syndrome);
    return 0;
}`, out: 'codeword 0110011\nerror at bit 5', end: 'The minimum distance is 3, so the code corrects any one error, or detects up to two errors if it is used only for detection. In general, a distance d detects d − 1 errors and corrects ⌊(d − 1)/2⌋.' })
  );
  of('net').viva.push(
    V('What is the difference between error detection and error correction?', 'Detection, such as parity or CRC, only tells us that something is wrong, and the data is sent again. Correction, such as a Hamming code, adds enough redundancy to repair the data at the receiver.', 'ধরা বনাম সারানো। যেখানে আবার পাঠানো কঠিন, যেমন মহাকাশযান, সেখানে সারানোই ভরসা।'),
    V('Compare Stop-and-Wait, Go-Back-N and Selective Repeat.', 'Stop-and-Wait sends one frame and waits. Go-Back-N sends a window of frames and, after a loss, resends that frame and all later ones. Selective Repeat resends only the lost frame, but the receiver needs a buffer.', 'একটা একটা করে, ভুল হলে সেখান থেকে সব আবার, শুধু হারানোটা আবার।', ['With k-bit sequence numbers, what is the largest window?', '2^k − 1 for Go-Back-N and 2^(k−1) for Selective Repeat.'])
  );

  // ═══════════ Database: B+ tree ═══════════
  of('db').map.push('B+ tree');
  of('db').written.push(
    W(10, 'What is a B+ tree? Insert 5, 10, 15, 20, 25 and 30 into an empty B+ tree of order 4. How does it differ from a B-tree, and why do databases use it for indexes?', 'B+ tree কী? order 4-এর খালি গাছে সংখ্যাগুলো ঢোকাও। B-tree থেকে পার্থক্য; ডেটাবেস কেন এটা নেয়?',
      'A B+ tree of order m is a balanced search tree in which an internal node has at most m children and a node holds at most m − 1 keys. **All the data entries are in the leaves**, the leaves are at the same level, and they are linked together.',
      'টেলিফোন বইয়ের মতো: ওপরে শুধু দিকনির্দেশ, আসল নম্বর সব শেষ পাতায়, আর পাতাগুলো পরপর জোড়া। তাই "১৫ থেকে ৩০" চাইলে একবার ঢুকে পাশাপাশি হাঁটলেই হয়।',
      { fig: { w: 470, h: 190, nodes: { r: [235, 40, '15 | 25', 'cur'], a: [80, 145, '5 | 10', 'good'], b: [235, 145, '15 | 20', 'good'], c: [390, 145, '25 | 30', 'good'] }, edges: [['r', 'a', '', 'arrow'], ['r', 'b', '', 'arrow'], ['r', 'c', '', 'arrow'], ['a', 'b', '', 'arrow good'], ['b', 'c', '', 'arrow good']] },
        figcap: { bn: 'শেষ অবস্থা: সবুজ তির মানে পাতাগুলো পরপর জোড়া', en: 'The final tree: the green arrows link the leaves in order' },
        ls: ['With order 4, a node holds at most 3 keys. 5, 10 and 15 fit in one leaf.', 'Insert 20: the leaf overflows and splits into [5, 10] and [15, 20]. The smallest key of the right leaf, 15, is **copied** up into a new root.', 'Insert 25: the last leaf becomes [15, 20, 25].', 'Insert 30: it overflows and splits into [15, 20] and [25, 30], and 25 is copied up. The root is [15, 25].'],
        tb: [['', 'B-tree', 'B+ tree'], ['Data entries', 'In every node', 'Only in the leaves'], ['Keys', 'Each key appears once', 'Keys in internal nodes are repeated in the leaves'], ['Leaves linked', 'No', 'Yes'], ['Range query', 'Moves up and down the tree', 'Walks along the leaves'], ['Search', 'May stop early', 'Always goes to a leaf']],
        end: 'A node is as large as a disk block, so it has a very large fan-out and the tree is shallow: with a fan-out of 100, three levels of pointers reach 100³ = 1,000,000 entries. Few levels mean few disk reads. When an internal node splits, its middle key is **moved** up, not copied.' })
  );
  of('db').viva.push(V('Why not use a binary search tree or a hash table as a database index?', 'A binary tree is too deep, so it needs many disk reads. A hash index finds one key quickly but cannot answer range queries or return rows in order. A B+ tree does both with few reads.', 'ডিস্ক থেকে পড়া ধীর, তাই **চ্যাপ্টা** গাছ চাই।'));

  // ═══════════ Algorithm: LCS, N-Queens ═══════════
  of('algo').map.push('LCS, N-Queens');
  of('algo').written.push(
    W(10, 'Find the longest common subsequence of ABCBDAB and BDCABA by dynamic programming. Give the recurrence, the program and the complexity.', 'ABCBDAB আর BDCABA-র LCS বের করো: recurrence, প্রোগ্রাম, complexity।',
      'A subsequence keeps the order of the characters but may skip some. Let c[i][j] be the length of an LCS of the first i characters of X and the first j characters of Y.',
      'দুই শব্দের শেষ অক্ষর মিললে দুটোই নাও, কোনাকুনি যাও। না মিললে একবার এর শেষটা বাদ, একবার ওরটা, যেটায় বেশি সেটা। Git-এর diff এভাবেই কাজ করে।',
      { ls: ['If i = 0 or j = 0, c[i][j] = 0.', 'If X[i] = Y[j], c[i][j] = c[i−1][j−1] + 1.', 'Otherwise, c[i][j] = max(c[i−1][j], c[i][j−1]).', 'Walk back from the last cell: on a match, take the character and go diagonally; otherwise go to the larger neighbour.'],
        tb: [['', '', 'B', 'D', 'C', 'A', 'B', 'A'], ['', '0', '0', '0', '0', '0', '0', '0'], ['A', '0', '0', '0', '0', '1', '1', '1'], ['B', '0', '1', '1', '1', '1', '2', '2'], ['C', '0', '1', '1', '2', '2', '2', '2'], ['B', '0', '1', '1', '2', '2', '3', '3'], ['D', '0', '1', '2', '2', '2', '3', '3'], ['A', '0', '1', '2', '2', '3', '3', '4'], ['B', '0', '1', '2', '2', '3', '4', '**4**']],
        prog: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
int main() {
    std::string x = "ABCBDAB", y = "BDCABA", lcs;
    int m = (int)x.size(), n = (int)y.size();
    std::vector<std::vector<int>> c(m + 1, std::vector<int>(n + 1, 0));
    for (int i = 1; i <= m; i++)
        for (int j = 1; j <= n; j++)
            c[i][j] = x[i - 1] == y[j - 1] ? c[i - 1][j - 1] + 1
                                           : std::max(c[i - 1][j], c[i][j - 1]);
    for (int i = m, j = n; i > 0 && j > 0;) {
        if (x[i - 1] == y[j - 1]) { lcs += x[i - 1]; i--; j--; }
        else if (c[i - 1][j] >= c[i][j - 1]) i--;
        else j--;
    }
    std::reverse(lcs.begin(), lcs.end());
    std::cout << c[m][n] << ' ' << lcs << '\\n';
}`, out: '4 BCBA', end: 'The time and the space are both O(mn). Trying all subsequences would take O(2^m · n). There can be several answers of the same length; BDAB is another one.' }),
    W(10, 'Solve the N-Queens problem by backtracking. Show a solution for 4 queens and count the solutions for 4 and 8 queens.', 'Backtracking দিয়ে N-Queens সমাধান করো; ৪ রানির একটা সমাধান, আর ৪ ও ৮ রানির মোট সমাধান কয়টা?',
      'Place n queens on an n × n board so that no two share a row, column or diagonal. Put one queen in each row. Try the columns one by one; if a column is safe, go to the next row; if no column is safe, **go back** and move the previous queen.',
      'ভুল গলিতে ঢুকলে শেষ পর্যন্ত না গিয়ে শেষ মোড়ে ফিরে এসো। দুই রানি কোনাকুনি কিনা বোঝার উপায়: সারির পার্থক্য = কলামের পার্থক্য।',
      { tb: [['', '1', '2', '3', '4'], ['Row 1', '·', 'Q', '·', '·'], ['Row 2', '·', '·', '·', 'Q'], ['Row 3', 'Q', '·', '·', '·'], ['Row 4', '·', '·', 'Q', '·']],
        prog: `#include <stdio.h>
#include <stdlib.h>
int col[12], found;
int safe(int row, int c) {
    for (int r = 0; r < row; r++)
        if (col[r] == c || abs(col[r] - c) == row - r) return 0;
    return 1;
}
void place(int row, int n, int show) {
    if (row == n) {
        found++;
        if (show && found == 1) {
            for (int r = 0; r < n; r++) printf("%d ", col[r] + 1);
            printf("is the first solution\\n");
        }
        return;
    }
    for (int c = 0; c < n; c++)
        if (safe(row, c)) {
            col[row] = c;
            place(row + 1, n, show);      /* returning here = backtracking */
        }
}
int main() {
    place(0, 4, 1);
    printf("4 queens: %d solutions\\n", found);
    found = 0;
    place(0, 8, 0);
    printf("8 queens: %d solutions\\n", found);
    return 0;
}`, out: '2 4 1 3 is the first solution\n4 queens: 2 solutions\n8 queens: 92 solutions', end: 'The worst case is O(n!), but pruning removes most of the branches. There is no solution for n = 2 or n = 3.' })
  );

  // ═══════════ Compiler ═══════════
  before('ai', { id: 'comp', icon: '🛠️', title: { bn: 'Compiler Design', en: 'Compiler Design' },
    map: ['Phases of a compiler', 'Left recursion, left factoring', 'FIRST, FOLLOW, LL(1)', 'LR parsing', 'Intermediate code', 'Optimisation'],
    written: [
      W(10, 'Explain the phases of a compiler with the output of each phase for position = initial + rate * 60.', 'Compiler-এর ধাপগুলো বোঝাও; position = initial + rate * 60-এ প্রতি ধাপে কী বের হয়?',
        'A compiler translates a source program into a target program. The **front end** (analysis) depends on the source language, and the **back end** (synthesis) depends on the target machine. The symbol table and the error handler work with every phase.',
        'বই অনুবাদের মতো: অক্ষর থেকে শব্দ, শব্দ থেকে বাক্য, বাক্যের অর্থ ঠিক আছে কি না, খসড়া অনুবাদ, খসড়া ছোট করা, শেষে চূড়ান্ত লেখা।',
        { tb: [['Phase', 'What it does', 'Output'], ['Lexical analysis', 'Groups characters into tokens', '`id1 = id2 + id3 * 60`'], ['Syntax analysis', 'Checks the grammar and builds a tree', 'Syntax tree with = at the root and * below +'], ['Semantic analysis', 'Checks types and adds conversions', '60 becomes inttofloat(60)'], ['Intermediate code', 'Writes simple machine-independent code', '`t1 = inttofloat(60); t2 = id3 * t1; t3 = id2 + t2; id1 = t3`'], ['Code optimisation', 'Makes the code shorter or faster', '`t1 = id3 * 60.0; id1 = id2 + t1`'], ['Code generation', 'Writes target code and chooses registers', '`LDF R2, id3; MULF R2, R2, #60.0; LDF R1, id2; ADDF R1, R1, R2; STF id1, R1`']], end: 'Lexical errors include illegal characters, syntax errors include a missing semicolon, and semantic errors include a type mismatch.' }),
      W(5, 'What is left recursion? Remove it from E → E + T | T and T → T * F | F. What is left factoring?', 'Left recursion কী? এই grammar থেকে সরাও। Left factoring কী?',
        'A grammar is left recursive if a nonterminal can derive a string that begins with itself, as in A → Aα | β. A top-down parser would call itself for ever. Replace the rules by **A → βA′ and A′ → αA′ | ε**.',
        'E বের করতে আগে E লাগবে, তার জন্য আবার E... কখনো শুরুই হয় না। তাই আগে β নাও, তারপর লেজটা যতবার খুশি।',
        { ls: ['E → TE′', 'E′ → +TE′ | ε', 'T → FT′', 'T′ → *FT′ | ε'], end: '**Left factoring** takes out a common prefix so that one look-ahead symbol is enough to decide: A → αβ₁ | αβ₂ becomes A → αA′ and A′ → β₁ | β₂.' }),
      W(10, "For the grammar E → TE′, E′ → +TE′ | ε, T → FT′, T′ → *FT′ | ε, F → (E) | id, find the FIRST and FOLLOW sets, build the LL(1) table and parse id + id.", 'FIRST ও FOLLOW বের করো, LL(1) টেবিল বানাও, id + id parse করো।',
        'FIRST(α) is the set of terminals that can begin a string derived from α. FOLLOW(A) is the set of terminals that can come immediately after A. LL(1) means: scan from **L**eft to right, produce a **L**eftmost derivation, use **1** symbol of look-ahead.',
        'FIRST = এ কী দিয়ে **শুরু** হতে পারে। FOLLOW = এর **ঠিক পরে** কে আসতে পারে। ε-এর বেলায় FOLLOW লাগে: আমি উধাও হলে আমার পরের জন কে?',
        { tb: [['', 'id', '+', '*', '(', ')', '$'], ['E', 'E → TE′', '', '', 'E → TE′', '', ''], ['E′', '', 'E′ → +TE′', '', '', 'E′ → ε', 'E′ → ε'], ['T', 'T → FT′', '', '', 'T → FT′', '', ''], ['T′', '', 'T′ → ε', 'T′ → *FT′', '', 'T′ → ε', 'T′ → ε'], ['F', 'F → id', '', '', 'F → (E)', '', '']],
          ls: ['FIRST(E) = FIRST(T) = FIRST(F) = { (, id }. FIRST(E′) = { +, ε }. FIRST(T′) = { *, ε }.', 'FOLLOW(E) = FOLLOW(E′) = { ), $ }. FOLLOW(T) = FOLLOW(T′) = { +, ), $ }. FOLLOW(F) = { +, *, ), $ }.', 'Table rule: for A → α, put the rule in M[A, a] for every a in FIRST(α). If ε is in FIRST(α), put it in M[A, b] for every b in FOLLOW(A).', 'Parsing id + id: E → TE′, T → FT′, F → id, match id, T′ → ε, E′ → +TE′, match +, T → FT′, F → id, match id, T′ → ε, E′ → ε, accept.'],
          prog: `#include <cstdio>
#include <initializer_list>
const char *p;                       // recursive descent: one function per nonterminal
int E();
int F() {                            // F -> ( E ) | digit
    if (*p == '(') { p++; int v = E(); p++; return v; }
    return *p++ - '0';
}
int T() {                            // T -> F T',  T' -> * F T' | empty
    int v = F();
    while (*p == '*') { p++; v *= F(); }
    return v;
}
int E() {                            // E -> T E',  E' -> + T E' | empty
    int v = T();
    while (*p == '+') { p++; v += T(); }
    return v;
}
int main() {
    for (const char *s : {"2+3*4", "(2+3)*4"}) { p = s; printf("%s = %d\\n", s, E()); }
}`, out: '2+3*4 = 14\n(2+3)*4 = 20', end: 'Every cell has at most one rule, so the grammar **is LL(1)**. A left-recursive or ambiguous grammar is never LL(1).' }),
      W(5, 'Distinguish between top-down and bottom-up parsing. What are the shift-reduce and reduce-reduce conflicts?', 'Top-down আর bottom-up parsing-এর পার্থক্য; shift-reduce ও reduce-reduce conflict কী?',
        'A top-down parser starts from the start symbol and expands it. A bottom-up parser starts from the input and reduces it to the start symbol.',
        'Top-down = আগে গাছের মাথা, পরে পাতা। Bottom-up = পাতা জুড়ে জুড়ে মাথায় ওঠা।',
        { tb: [['', 'Top-down', 'Bottom-up'], ['Derivation', 'Leftmost', 'Rightmost, in reverse'], ['Examples', 'Recursive descent, LL(1)', 'SLR(1), LALR(1), LR(1)'], ['Left recursion', 'Not allowed', 'Allowed'], ['Power', 'Smaller class of grammars', 'Larger class: every LL(1) grammar is also LR(1)'], ['Tools', 'ANTLR', 'Yacc, Bison']], end: 'In a **shift-reduce** conflict, the parser cannot decide whether to read the next symbol or to reduce; the dangling else is the usual example. In a **reduce-reduce** conflict, two rules could be used to reduce. Power increases in the order LR(0), SLR(1), LALR(1), LR(1).' }),
      W(5, 'Write the three-address code and the quadruples for a = b * -c + b * -c, and optimise it. Name four machine-independent optimisations.', 'Three-address code ও quadruple লেখো, optimise করো; চারটি optimisation-এর নাম দাও।',
        'In three-address code each instruction has at most one operator on the right side. A quadruple stores the operator, two arguments and the result.',
        'একই হিসাব দুবার? একবার করে ফল রেখে দাও, এটাই common subexpression elimination।',
        { tb: [['', 'op', 'arg1', 'arg2', 'result'], ['0', 'minus', 'c', '', 't1'], ['1', '`*`', 'b', 't1', 't2'], ['2', 'minus', 'c', '', 't3'], ['3', '`*`', 'b', 't3', 't4'], ['4', '+', 't2', 't4', 't5'], ['5', '=', 't5', '', 'a']],
          ls: ['After common subexpression elimination: `t1 = -c; t2 = b * t1; a = t2 + t2`.', 'Constant folding: 2 `*` 3 becomes 6 at compile time.', 'Dead code elimination: remove code whose result is never used.', 'Loop-invariant code motion: move a fixed calculation out of the loop.', 'Strength reduction: replace i `*` 4 in a loop by repeated addition.'] })
    ],
    viva: [
      V('What is a token, a lexeme and a pattern?', 'A token is a category such as identifier or number. A lexeme is the actual text in the program, such as count. A pattern is the rule, usually a regular expression, that the lexemes of a token match.', 'Token = পদ (বিশেষ্য), lexeme = আসল শব্দ (ঢাকা), pattern = চেনার নিয়ম।'),
      V('What is a symbol table?', 'A data structure that stores each name with its type, scope and memory address. It is usually a hash table and is used by all phases.', 'নামের হাজিরা খাতা।'),
      V('Why is the lexical analyser separate from the parser?', 'It makes both simpler and faster: regular expressions are enough for tokens, while the parser needs a context-free grammar. It also removes spaces and comments.', 'আগে বানান, পরে ব্যাকরণ।'),
      V('What is the difference between a single-pass and a multi-pass compiler?', 'A single-pass compiler reads the program once; it is fast and uses little memory, but optimises little. A multi-pass compiler goes over an intermediate form several times and produces better code.', 'একবার পড়ে পরীক্ষা, নাকি রিভিশন দিয়ে।'),
      V('What do a linker and a loader do?', 'The linker joins object files and libraries into one executable and fixes the addresses between them. The loader puts the executable into memory and starts it.', 'Linker = বগি জোড়া, loader = ট্রেন প্ল্যাটফর্মে আনা।'),
      V('What is bootstrapping?', 'Writing a compiler in the language that it compiles. A small first version is written in another language and is then used to compile the full one.', 'প্রথম হাতুড়িটা অন্য কিছু দিয়ে বানাতে হয়, তারপর হাতুড়ি দিয়েই হাতুড়ি।')
    ] });

  // ═══════════ Numerical Methods ═══════════
  before('quick', { id: 'num', icon: '📐', title: { bn: 'Numerical Methods', en: 'Numerical Methods' },
    map: ['Roots of equations', 'Interpolation', 'Numerical integration', 'Linear systems', 'Differential equations', 'Errors'],
    written: [
      W(10, 'Explain the bisection and Newton–Raphson methods. Find the root of x³ − x − 2 = 0 near 1.5 by both methods and compare them.', 'Bisection ও Newton–Raphson বোঝাও; x³ − x − 2 = 0-এর মূল দুভাবে বের করে তুলনা করো।',
        '**Bisection:** if f is continuous and f(a)·f(b) < 0, a root lies between a and b. Take the midpoint and keep the half in which the sign changes. **Newton–Raphson:** follow the tangent: **x₍ₙ₊₁₎ = xₙ − f(xₙ)/f′(xₙ)**. Here f′(x) = 3x² − 1.',
        'Bisection = অভিধানে অর্ধেক অর্ধেক করে খোঁজা: ধীর, কিন্তু নিশ্চিত। Newton = ঢাল বেয়ে লাফ: দারুণ দ্রুত, তবে শুরুটা খারাপ হলে ছিটকে যায়।',
        { prog: `#include <cstdio>
double f(double x) { return x * x * x - x - 2; }
double df(double x) { return 3 * x * x - 1; }
int main() {
    double a = 1, b = 2;                 // f(1) < 0 < f(2)
    for (int i = 1; i <= 5; i++) {
        double m = (a + b) / 2;
        if (f(a) * f(m) < 0) b = m;
        else a = m;
        printf("bisection %d: %.5f\\n", i, m);
    }
    double x = 1.5;
    for (int i = 1; i <= 3; i++) {
        x -= f(x) / df(x);
        printf("newton %d: %.7f\\n", i, x);
    }
}`, out: 'bisection 1: 1.50000\nbisection 2: 1.75000\nbisection 3: 1.62500\nbisection 4: 1.56250\nbisection 5: 1.53125\nnewton 1: 1.5217391\nnewton 2: 1.5213798\nnewton 3: 1.5213797',
          tb: [['', 'Bisection', 'Newton–Raphson'], ['Needs', 'An interval with a change of sign', 'One starting value and the derivative'], ['Convergence', 'Linear: the error halves each time', 'Quadratic near a simple root'], ['Reliable', 'Always converges', 'May fail if f′(x) is near zero or the start is bad'], ['Error after n steps', 'At most (b − a)/2ⁿ', 'Correct digits roughly double each step']] }),
      W(10, "Derive or state the trapezoidal and Simpson's 1/3 rules. Evaluate the integral of 1/(1 + x²) from 0 to 1 with n = 4 by both rules.", "Trapezoidal ও Simpson's 1/3 rule লেখো; 0 থেকে 1 পর্যন্ত 1/(1 + x²)-এর সমাকলন n = 4 দিয়ে বের করো।",
        'With h = (b − a)/n: **Trapezoidal** = (h/2)[y₀ + 2(y₁ + … + y₍ₙ₋₁₎) + yₙ]. **Simpson 1/3** = (h/3)[y₀ + 4(sum of odd y) + 2(sum of the other even y) + yₙ], where **n must be even**.',
        'Trapezoidal = দুই বিন্দু সোজা দাগে জোড়া। Simpson = তিন বিন্দুতে বাঁকা দাগ, তাই অনেক নিখুঁত। সহগ মনে রাখো: 1 4 2 4 1।',
        { tb: [['x', '0', '0.25', '0.5', '0.75', '1'], ['y', '1', '0.941176', '0.8', '0.64', '0.5']],
          prog: `#include <cstdio>
double f(double x) { return 1 / (1 + x * x); }
int main() {
    const int n = 4;
    double a = 0, b = 1, h = (b - a) / n, t = f(a) + f(b), s = t;
    for (int i = 1; i < n; i++) {
        t += 2 * f(a + i * h);
        s += (i % 2 ? 4 : 2) * f(a + i * h);
    }
    printf("trapezoidal %.6f\\nsimpson %.6f\\n", t * h / 2, s * h / 3);
}`, out: 'trapezoidal 0.782794\nsimpson 0.785392', end: 'The exact value is π/4 = 0.785398. The error of the trapezoidal rule is O(h²) and that of Simpson\'s rule is O(h⁴).' }),
      W(10, "Solve y′ = x + y, y(0) = 1 for y(0.1) with h = 0.1 by Euler's method and by the fourth-order Runge–Kutta method.", 'y′ = x + y, y(0) = 1 হলে y(0.1) বের করো: Euler ও RK4 দিয়ে।',
        "**Euler:** y₁ = y₀ + h·f(x₀, y₀). **RK4:** y₁ = y₀ + (h/6)(k₁ + 2k₂ + 2k₃ + k₄), where k₁ is the slope at the start, k₂ and k₃ are slopes at the middle, and k₄ is the slope at the end.",
        'Euler শুরুর ঢাল দেখেই পুরো পথ হাঁটে। RK4 পথে চারবার ঢাল মাপে, মাঝেরগুলোকে দ্বিগুণ গুরুত্ব দেয়।',
        { tb: [['Slope', 'Formula', 'Value'], ['k₁', 'f(0, 1)', '1'], ['k₂', 'f(0.05, 1 + 0.05k₁) = f(0.05, 1.05)', '1.1'], ['k₃', 'f(0.05, 1 + 0.05k₂) = f(0.05, 1.055)', '1.105'], ['k₄', 'f(0.1, 1 + 0.1k₃) = f(0.1, 1.1105)', '1.2105']],
          prog: `#include <cstdio>
double f(double x, double y) { return x + y; }
int main() {
    double x = 0, y = 1, h = 0.1;
    double k1 = f(x, y);
    double k2 = f(x + h / 2, y + h / 2 * k1);
    double k3 = f(x + h / 2, y + h / 2 * k2);
    double k4 = f(x + h, y + h * k3);
    printf("euler %.6f\\n", y + h * k1);
    printf("rk4   %.6f\\n", y + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4));
}`, out: 'euler 1.100000\nrk4   1.110342', end: 'The exact solution is y = 2eˣ − x − 1, so y(0.1) = 1.110342. The global error of Euler is O(h) and that of RK4 is O(h⁴).' }),
      W(5, 'Solve by Gauss elimination: 2x + y − z = 8, −3x − y + 2z = −11, −2x + y + 2z = −3. Why is pivoting used?', 'Gauss elimination দিয়ে সমাধান করো। Pivoting কেন লাগে?',
        'Turn the system into an upper triangular one by row operations, then find the unknowns from the last to the first.',
        'নিচের বাঁ কোনা শূন্য বানাও, তারপর নিচ থেকে ওপরে ওঠো।',
        { ls: ['R2 → R2 + 1.5R1 gives 0.5y + 0.5z = 1. R3 → R3 + R1 gives 2y + z = 5.', 'R3 → R3 − 4R2 gives −z = 1, so **z = −1**.', 'From 0.5y + 0.5(−1) = 1, **y = 3**.', 'From 2x + 3 − (−1) = 8, **x = 2**.'], end: '**Partial pivoting** swaps rows so that the largest available element is the pivot. It avoids division by zero and reduces rounding error. The method takes O(n³) time.' }),
      W(5, "Use Lagrange's interpolation to find f(2) from the points (0, 1), (1, 3) and (3, 13).", "Lagrange interpolation দিয়ে f(2) বের করো।",
        'P(x) = Σ yᵢLᵢ(x), where Lᵢ(x) is the product of (x − xⱼ)/(xᵢ − xⱼ) over all j ≠ i. Each Lᵢ is 1 at its own point and 0 at the others.',
        'প্রতিটি বিন্দুর একটা করে "ভোট", দূরত্ব দেখে ভোটের ওজন।',
        { ls: ['L₀(2) = (2 − 1)(2 − 3) / ((0 − 1)(0 − 3)) = −1/3', 'L₁(2) = (2 − 0)(2 − 3) / ((1 − 0)(1 − 3)) = 1', 'L₂(2) = (2 − 0)(2 − 1) / ((3 − 0)(3 − 1)) = 1/3', 'f(2) = 1(−1/3) + 3(1) + 13(1/3) = **7**'], end: 'The points lie on x² + x + 1, and 4 + 2 + 1 = 7. The x values need not be equally spaced, which is the advantage over the Newton forward formula.' })
    ],
    viva: [
      V('What is the difference between truncation error and rounding error?', 'Truncation error comes from the method, such as cutting off a Taylor series. Rounding error comes from the computer storing a limited number of digits.', 'একটা সূত্র ছোট করার দাম, আরেকটা সংখ্যা ছোট করার দাম।', ['What happens if h is made very small?', 'The truncation error falls, but the rounding error grows, so there is a best value of h.']),
      V('When does the Newton–Raphson method fail?', 'When the derivative is zero or very small near the root, when the starting value is far away, or when the iterations go round in a cycle.', 'সমতল জায়গায় ঢাল ধরে লাফ দিলে কোথায় পড়বে ঠিক নেই।'),
      V('What is the difference between interpolation and extrapolation?', 'Interpolation estimates a value inside the range of the known points; extrapolation goes outside it and is less reliable.', 'মাঝেরটা আন্দাজ, নাকি ভবিষ্যৎ আন্দাজ।'),
      V('What is the difference between a direct and an iterative method for linear systems?', 'A direct method, such as Gauss elimination, gives the answer in a fixed number of steps. An iterative method, such as Gauss–Seidel, improves a guess and suits large sparse systems.', 'এক দফায় হিসাব, নাকি ঘষে ঘষে কাছে আসা।', ['When does Gauss–Seidel surely converge?', 'For example, when the matrix is strictly diagonally dominant.']),
      V('Why is 0.1 + 0.2 not equal to 0.3 in most programs?', 'Because 0.1 and 0.2 have no exact binary representation, so small rounding errors appear. Compare floating-point numbers with a tolerance instead of ==.', '১/৩ যেমন দশমিকে শেষ হয় না, ০.১ তেমনি binary-তে।')
    ] });

  // ═══════════ Computer Graphics ═══════════
  before('quick', { id: 'cg', icon: '🖌️', title: { bn: 'Computer Graphics', en: 'Computer Graphics' },
    map: ['Line drawing', '2D transformation', 'Clipping', 'Raster and vector', 'Colour models', 'Projection'],
    written: [
      W(10, "Explain Bresenham's line algorithm and find the points of the line from (2, 2) to (8, 5). Why is it better than DDA?", 'Bresenham-এর line algorithm বোঝাও; (2, 2) থেকে (8, 5)-এর বিন্দুগুলো বের করো। DDA-র চেয়ে ভালো কেন?',
        "Bresenham's algorithm chooses at each step the pixel nearest to the true line, using a decision parameter p. For a slope between 0 and 1: p₀ = 2Δy − Δx. If p < 0, keep y and add 2Δy; otherwise increase y by 1 and add 2Δy − 2Δx.",
        'প্রতি ধাপে এক ঘর ডানে; প্রশ্ন শুধু একটাই: **সোজা, নাকি এক ঘর ওপরে?** p-এর চিহ্ন দেখে উত্তর। পুরোটা পূর্ণসংখ্যায়।',
        { tb: [['x', 'y', 'p at this step', 'Next move'], ['2', '2', '0', 'p ≥ 0: right and up'], ['3', '3', '−6', 'p < 0: right'], ['4', '3', '0', 'right and up'], ['5', '4', '−6', 'right'], ['6', '4', '0', 'right and up'], ['7', '5', '−6', 'right'], ['8', '5', '', 'end']],
          prog: `#include <stdio.h>
int main() {
    int x = 2, y = 2, x2 = 8, y2 = 5;       /* slope between 0 and 1 */
    int dx = x2 - x, dy = y2 - y, p = 2 * dy - dx;
    while (1) {
        printf("(%d,%d) ", x, y);
        if (x == x2) break;
        x++;
        if (p < 0) p += 2 * dy;
        else { y++; p += 2 * dy - 2 * dx; }
    }
    printf("\\n");
    return 0;
}`, out: '(2,2) (3,3) (4,3) (5,4) (6,4) (7,5) (8,5)', end: 'DDA adds the slope and rounds at every step, so it uses floating-point arithmetic and collects rounding errors. Bresenham uses only integer addition and comparison, so it is **faster and exact**.' }),
      W(10, 'Write the 2D matrices for translation, scaling and rotation in homogeneous coordinates. Rotate the point (3, 1) by 90° anticlockwise about (1, 1).', 'Homogeneous coordinate-এ translation, scaling, rotation-এর matrix লেখো; (3, 1)-কে (1, 1)-এর চারদিকে 90° ঘোরাও।',
        'In homogeneous coordinates the point (x, y) is written as (x, y, 1). Then translation is also a matrix multiplication, so several transformations can be combined into **one** matrix.',
        'যেখানে ঘোরাব সেটাকে আগে কেন্দ্রে টেনে আনো, ঘোরাও, আবার জায়গায় ফেরত দাও।',
        { tb: [['Transformation', 'Row 1', 'Row 2', 'Row 3'], ['Translation', '1  0  tx', '0  1  ty', '0  0  1'], ['Scaling', 'sx  0  0', '0  sy  0', '0  0  1'], ['Rotation', 'cos θ  −sin θ  0', 'sin θ  cos θ  0', '0  0  1'], ['T(1, 1)·R(90°)·T(−1, −1)', '0  −1  2', '1  0  0', '0  0  1']],
          ls: ['Translate by (−1, −1): (3, 1) becomes (2, 0).', 'Rotate by 90°: (x, y) → (−y, x), so (2, 0) becomes (0, 2).', 'Translate back by (1, 1): the answer is **(1, 3)**.', 'Check with the combined matrix: x = 0·3 − 1·1 + 2 = 1 and y = 1·3 + 0·1 + 0 = 3.'], end: 'Matrix multiplication is not commutative: rotating and then translating is different from translating and then rotating.' }),
      W(5, 'Explain the Cohen–Sutherland line clipping algorithm. Clip the line from (−5, 3) to (15, 9) against the window (0, 0) to (10, 10).', 'Cohen–Sutherland line clipping বোঝাও; লাইনটা window অনুযায়ী কাটো।',
        'Each end point gets a 4-bit code: top, bottom, right, left. A bit is 1 if the point lies outside that edge.',
        'দুই মাথাই ভেতরে: রেখে দাও। দুটোই একই দিকে বাইরে: ফেলে দাও। নইলে কাটো।',
        { ls: ['If both codes are 0000, accept the line.', 'If the bitwise AND of the codes is not 0000, reject it: both ends are outside the same edge.', 'Otherwise replace an outside end by its intersection with the window edge, and repeat.', 'Here the codes are 0001 (left) and 0010 (right). The AND is 0000, so clip. The slope is (9 − 3)/(15 + 5) = 0.3.', 'At x = 0, y = 3 + 0.3 × 5 = 4.5. At x = 10, y = 3 + 0.3 × 15 = 7.5. The visible part runs from **(0, 4.5) to (10, 7.5)**.'] }),
      W(5, 'Differentiate between raster and vector graphics, and between the RGB and CMYK colour models.', 'Raster ও vector graphics, আর RGB ও CMYK-র পার্থক্য লেখো।',
        'Raster graphics store a grid of pixels. Vector graphics store shapes as mathematical descriptions.',
        'Raster = মোজাইক, কাছে গেলে টাইলস দেখা যায়। Vector = আঁকার নির্দেশ, যত বড় করো তত পরিষ্কার।',
        { tb: [['', 'Raster', 'Vector'], ['Enlarging', 'Becomes blurred', 'Stays sharp'], ['Best for', 'Photographs', 'Logos, fonts, maps, drawings'], ['Formats', 'JPEG, PNG, BMP', 'SVG, EPS']], end: 'RGB is **additive**: it mixes light on a screen, and all three together give white. CMYK is **subtractive**: it mixes ink on paper, and more ink gives a darker colour. An uncompressed image of 1024 × 768 pixels with 24-bit colour needs 1024 × 768 × 3 = 2,359,296 bytes = 2.25 MB.' })
    ],
    viva: [
      V('What is the difference between parallel and perspective projection?', 'In parallel projection the projectors are parallel, so sizes are kept; it is used in engineering drawings. In perspective projection they meet at the viewer, so distant objects look smaller, as the eye sees them.', 'রেললাইন দূরে গিয়ে মিশে যায়: perspective।'),
      V('What is antialiasing?', 'Smoothing the jagged edges of lines by giving the edge pixels in-between shades.', 'সিঁড়ির মতো কোনায় হালকা রং বুলিয়ে মসৃণ করা।'),
      V('What is hidden surface removal? Name a method.', 'Finding and not drawing the surfaces that are behind others. The z-buffer method keeps the depth of the nearest surface for every pixel.', 'যে সামনে, তাকেই দেখাও।', ['What is the cost of the z-buffer?', 'Extra memory for one depth value per pixel; in return it is simple and runs in hardware.']),
      V('What is resolution, and what is aspect ratio?', 'Resolution is the number of pixels, such as 1920 × 1080. The aspect ratio is width to height, here 16:9.', 'কয়টা বিন্দু, আর চওড়া-লম্বার অনুপাত।'),
      V('What is a Bézier curve?', 'A smooth curve controlled by a few points. It begins at the first point and ends at the last, and it always stays inside the convex hull of its control points. Fonts use them.', 'পেরেকে সুতা টেনে বাঁক বানানো।')
    ] });

  // ═══════════ Cloud, blockchain, IoT, big data ═══════════
  before('quick', { id: 'new', icon: '☁️', title: { bn: 'Cloud, Blockchain, IoT ও Big Data', en: 'Cloud, Blockchain, IoT & Big Data' },
    map: ['Cloud service models', 'Virtualisation', 'Blockchain', 'IoT, smart agriculture', 'Big data', 'Edge computing'],
    written: [
      W(10, 'What is cloud computing? Explain its five essential characteristics, the three service models and the four deployment models.', 'Cloud computing কী? পাঁচ বৈশিষ্ট্য, তিন service model, চার deployment model লেখো।',
        'Cloud computing is the delivery of shared computing resources, such as servers, storage and applications, over the network on demand, with payment by use. NIST lists **five characteristics**: on-demand self-service, broad network access, resource pooling, rapid elasticity and measured service.',
        'বিদ্যুতের মতো: নিজে জেনারেটর না কিনে লাইন নাও, যত খরচ তত বিল। IaaS = খালি বাসা ভাড়া, PaaS = রান্নাঘরসহ বাসা, SaaS = হোটেলে খাওয়া।',
        { tb: [['Model', 'The provider gives', 'You manage', 'Example'], ['IaaS', 'Virtual machines, storage, network', 'Operating system, runtime, application, data', 'Amazon EC2'], ['PaaS', 'All that, plus the operating system and runtime', 'Application and data', 'Google App Engine'], ['SaaS', 'The finished application', 'Only your data and settings', 'Gmail']],
          ls: ['Public cloud: open to everyone and run by a provider.', 'Private cloud: for one organisation.', 'Community cloud: shared by organisations with the same needs, such as several universities.', 'Hybrid cloud: a combination of two or more of these.'], end: '**Advantages:** low starting cost, quick scaling, and backup in several places. **Concerns:** privacy, dependence on the Internet, and the difficulty of leaving a provider (vendor lock-in).' }),
      W(10, 'What is a blockchain? Explain its structure with a figure, why it is hard to change, and compare Proof of Work with Proof of Stake.', 'Blockchain কী? ছবিসহ গঠন, কেন বদলানো কঠিন, PoW আর PoS-এর তুলনা।',
        'A blockchain is a distributed ledger, shared by many computers, in which records are grouped into blocks. Each block stores its transactions, a time stamp and the **hash of the previous block**, so the blocks form a chain.',
        'খাতার প্রতি পাতায় আগের পাতার সিলমোহরের ছাপ। একটা পুরোনো পাতা বদলালে পরের সব ছাপ অমিল, আর খাতার কপি হাজারজনের কাছে।',
        { fig: { w: 560, h: 130, nodes: { a: [95, 65, 'Block 1\nprev: 0000\nhash: 8f3a', 'good'], b: [280, 65, 'Block 2\nprev: 8f3a\nhash: 21c7', 'good'], c: [465, 65, 'Block 3\nprev: 21c7\nhash: b90e', 'good'] }, edges: [['b', 'a', '', 'arrow'], ['c', 'b', '', 'arrow']] },
          figcap: { bn: 'প্রতিটি ব্লক আগেরটার hash মনে রাখে (hash-গুলো উদাহরণ)', en: 'Each block stores the hash of the one before it (the hashes are examples)' },
          tb: [['', 'Proof of Work', 'Proof of Stake'], ['Who adds the block', 'The first to solve a hard hash puzzle', 'A validator chosen according to the coins it has locked'], ['Cost of cheating', 'Computing power and electricity', 'The locked coins can be lost'], ['Energy use', 'Very high', 'Low'], ['Example', 'Bitcoin', 'Ethereum since 2022']],
          ls: ['If one transaction changes, the hash of its block changes.', 'Then the next block no longer matches, and neither do the blocks after it.', 'The attacker would have to redo all of them faster than the rest of the network, on most of the copies.'], end: '**Uses:** digital currency, land records, certificate verification and supply chains. It is not a good choice when one trusted organisation can simply keep an ordinary database.' }),
      W(10, 'What is the Internet of Things? Explain its layers and design an IoT-based smart irrigation system for a coastal farm.', 'IoT কী? স্তরগুলো বোঝাও, আর উপকূলের জমির জন্য smart irrigation system ডিজাইন করো।',
        'The Internet of Things is a network of physical objects with sensors, software and connectivity that collect and exchange data and can act on it.',
        'গাছের গোড়ায় সেন্সর, মাঠে ছোট কম্পিউটার, দূরে সার্ভার, হাতে ফোন। উপকূলে শুধু ভেজা কি না দেখলে হবে না, পানি **লবণাক্ত** কি না সেটাও দেখতে হবে।',
        { tb: [['Layer', 'Job', 'In this system'], ['Perception', 'Sense and act', 'Soil moisture, temperature and salinity (EC) sensors; water pump'], ['Network', 'Carry the data', 'LoRa from the field to a gateway, then mobile data'], ['Processing', 'Store and decide', 'Server with a database and the irrigation rule'], ['Application', 'Serve the user', 'Mobile app or SMS in Bangla']],
          ls: ['Every 15 minutes the node reads moisture and salinity and then sleeps to save the battery.', 'If the moisture is below the limit **and** the salinity of the water is safe, start the pump.', 'If the water is too saline, do not irrigate; warn the farmer and suggest stored rainwater.', 'Stop the pump when the moisture reaches the upper limit.', 'Keep the data to improve the limits for each crop.'], end: '**Challenges:** electricity (use solar power), weak network (store the data and send it later), the cost and calibration of sensors, and security. The limits must come from agricultural experts for each crop and soil.' }),
      W(5, 'What is big data? Explain the five Vs. Show how MapReduce counts words.', 'Big data কী? পাঁচ V; MapReduce দিয়ে শব্দ গোনা দেখাও।',
        'Big data means data sets that are too large, too fast or too varied for ordinary tools. The five Vs are **volume, velocity, variety, veracity and value**.',
        'ভোট গোনা ভাবো: প্রতি কেন্দ্রে আলাদা গোনা (map), একই প্রার্থীর কাগজ এক জায়গায় (shuffle), শেষে যোগ (reduce)।',
        { tb: [['Step', 'Input "rice fish rice"'], ['Map', '(rice, 1), (fish, 1), (rice, 1)'], ['Shuffle and sort', 'fish: [1]; rice: [1, 1]'], ['Reduce', '(fish, 1), (rice, 2)']], end: 'Hadoop stores the data in HDFS and runs MapReduce near the data. Spark keeps data in memory, so it is much faster for repeated processing.' })
    ],
    viva: [
      V('What is the difference between a virtual machine and a container?', 'A virtual machine has its own operating system on top of a hypervisor. Containers share the kernel of the host, so they are smaller and start faster, but they are less isolated.', 'আলাদা বাড়ি, নাকি একই ভবনে আলাদা ফ্ল্যাট।', ['Give an example of each.', 'VirtualBox runs virtual machines; Docker runs containers.']),
      V('What is a cryptographic hash function?', 'It turns data of any size into a fixed-size value. It is easy to compute, practically impossible to reverse, and a tiny change in the input changes the output completely. SHA-256 is an example.', 'আঙুলের ছাপ: মানুষ থেকে ছাপ পাওয়া যায়, ছাপ থেকে মানুষ বানানো যায় না।'),
      V('What is a smart contract?', 'A program stored on a blockchain that runs automatically when its conditions are met.', 'শর্ত মিললেই টাকা চলে যায়, মাঝখানে কেউ লাগে না।'),
      V('What is the difference between edge and cloud computing?', 'Edge computing processes data near the place where it is produced, which reduces delay and traffic. Cloud computing sends it to distant data centres with far more capacity.', 'জরুরি সিদ্ধান্ত মাঠেই, বড় হিসাব দূরের সার্ভারে।'),
      V('What is the Fourth Industrial Revolution?', 'The change brought by joining the physical and digital worlds through AI, robotics, IoT, big data, 3D printing and biotechnology.', 'বাষ্প → বিদ্যুৎ → কম্পিউটার → সব একসাথে জোড়া।', ['What were the first three?', 'Steam and mechanisation; electricity and mass production; electronics and computers.']),
      V('How can ICT help agriculture in Bangladesh?', 'Through disease detection from leaf photographs, weather and flood warnings by SMS, smart irrigation, satellite or drone monitoring of crops, and direct online markets for farmers.', 'কৃষি বিশ্ববিদ্যালয়ে এটা প্রায় নিশ্চিত প্রশ্ন। **একটা উদাহরণ নিজের গবেষণার সাথে জুড়ে দাও।**'),
      V('What is virtualisation?', 'Running several virtual machines on one physical machine through a hypervisor. It is the basis of cloud computing, because it lets hardware be shared safely.', 'এক কম্পিউটারের ভেতরে কয়েকটা কম্পিউটার।')
    ] });
})();
