/* 🎓 লেকচারার প্রস্তুতি — অংশ ২: C/C++, OOP, Discrete Math, Software Engineering, ভাইভা বোর্ড
   ফরম্যাট lect-data-1.js-এর মতোই। sizeof-এর উত্তরগুলো ৪ বাইট int ধরে। */
(function () {
  'use strict';
  const W = (m, q, b, a, x, o = {}) => ({ m, q, b, a, x, ...o });
  const V = (q, a, x, f) => ({ q, a, x, f });
  window.LECT = window.LECT || [];
  window.LECT.push(
  { id: 'c', icon: '💻', title: { bn: 'C / C++ Programming', en: 'C / C++ Programming' },
    map: ['Pointers and arrays', 'Functions, recursion', 'Strings', 'Structures and unions', 'Dynamic memory', 'File handling', 'Preprocessor, storage classes'],
    written: [
      W(5, 'Find the output of the following program and explain each line.', 'আউটপুট কী? প্রতি লাইন ব্যাখ্যা করো।',
        '`p` points to a[0], which holds 10. The key is that postfix ++ binds tighter than *, but its effect comes after the old value is used.',
        '`*p++` মানে আগে মান নাও, পরে **আঙুল** সরাও। `(*p)++` মানে আঙুল একই জায়গায়, **মান** বাড়াও। `*++p` মানে আগে আঙুল সরাও, পরে মান নাও।',
        { code: `#include <stdio.h>
int main() {
    int a[] = {10, 20, 30, 40};
    int *p = a;
    printf("%d\\n", *p++);
    printf("%d\\n", (*p)++);
    printf("%d\\n", *++p);
    printf("%d %d\\n", a[1], (int)(p - a));
    return 0;
}`, out: '10\n20\n30\n21 2', ls: ['`*p++` gives 10, then p moves to a[1].', '`(*p)++` gives 20, then a[1] becomes 21.', '`*++p` moves p to a[2] first and gives 30.', 'a[1] is now 21, and p − a = 2 elements, not bytes.'] }),
      W(5, 'Distinguish between call by value and call by reference. Write a function that swaps two integers in C and in C++.', 'Call by value আর call by reference-এর পার্থক্য, swap লেখো।',
        'In **call by value** the function receives a copy, so the caller\'s variable does not change. In **call by reference** it works on the original variable. C has only call by value; we get the same effect by passing addresses. C++ also has true references.',
        'খাতার ফটোকপি দিলে আমার খাতা বদলায় না। খাতাটা কোথায় আছে সেই ঠিকানা দিলে বদলায়।',
        { prog: `#include <cstdio>
void noSwap(int a, int b) { int t = a; a = b; b = t; }        // copies only
void swapC(int *a, int *b) { int t = *a; *a = *b; *b = t; }   // C: pass addresses
void swapCpp(int &a, int &b) { int t = a; a = b; b = t; }     // C++: references
int main() {
    int x = 3, y = 7;
    noSwap(x, y);    printf("%d %d\\n", x, y);
    swapC(&x, &y);   printf("%d %d\\n", x, y);
    swapCpp(x, y);   printf("%d %d\\n", x, y);
}`, out: '3 7\n7 3\n3 7' }),
      W(5, 'What is the output of the following program? Explain the role of the static variable and draw the sequence of calls.', 'আউটপুট কী? static কী করছে?',
        'A `static` local variable is created once, is initialised once, and keeps its value between calls. Here all the recursive calls share the same `count`, while each call has its own `n`.',
        'প্রতিবার ফাংশনে ঢুকলে `n` নতুন, কিন্তু `count` সবার জন্য একটাই খাতা। ফেরার পথে `n` ছাপা হয় বলে উল্টো ক্রম: ১, ২, ৩।',
        { code: `#include <stdio.h>
void f(int n) {
    static int count = 0;
    count++;
    if (n > 1) f(n - 1);
    printf("n=%d count=%d\\n", n, count);
}
int main() {
    f(3);
    return 0;
}`, out: 'n=1 count=3\nn=2 count=3\nn=3 count=3', ls: ['f(3) sets count = 1 and calls f(2).', 'f(2) sets count = 2 and calls f(1).', 'f(1) sets count = 3 and prints first.', 'Then f(2) and f(3) resume and print, with count still 3.'] }),
      W(5, 'Write a C program to reverse a string and check whether it is a palindrome, without using library string functions.', 'লাইব্রেরি ফাংশন ছাড়া string উল্টাও, palindrome কিনা দেখো।',
        'A C string ends with the null character `\\0`, so its length is found by counting up to it. Two indexes then move towards each other, swapping characters. This takes O(n) time and O(1) extra space.',
        'দুই প্রান্ত থেকে দুজন হেঁটে আসছে, জায়গা বদলাচ্ছে, মাঝখানে দেখা হলে থামো।',
        { prog: `#include <stdio.h>
int length(const char s[]) {
    int n = 0;
    while (s[n] != '\\0') n++;
    return n;
}
void reverse(char s[]) {
    for (int i = 0, j = length(s) - 1; i < j; i++, j--) {
        char t = s[i]; s[i] = s[j]; s[j] = t;
    }
}
int isPalindrome(const char s[]) {
    for (int i = 0, j = length(s) - 1; i < j; i++, j--)
        if (s[i] != s[j]) return 0;
    return 1;
}
int main() {
    char s[] = "lecture";
    reverse(s);
    printf("%s %d %d\\n", s, isPalindrome("madam"), isPalindrome(s));
    return 0;
}`, out: 'erutcel 1 0' }),
      W(5, 'Differentiate between a structure and a union. Find the size of each in the given program, assuming a 4-byte int.', 'Structure আর union-এর পার্থক্য, আর sizeof বের করো।',
        'The members of a structure each have their own memory. The members of a union share the same memory, so only the last one written is valid, and the size is that of the largest member.',
        'Structure = প্রত্যেকের আলাদা ঘর। Union = একটাই ঘর, পালা করে থাকা। আর `int` ৪-এর গুণিতক ঠিকানায় বসতে চায় বলে মাঝে ফাঁকা জায়গা (**padding**) থাকে।',
        { code: `#include <stdio.h>
struct S { char c; int i; char d; };
union  U { char c; int i; char d; };
int main() {
    printf("%d %d\\n", (int)sizeof(struct S), (int)sizeof(union U));
    return 0;
}`, out: '12 4', end: 'The structure is 1 + 3 (padding) + 4 + 1 + 3 (padding) = 12 bytes, not 6. Reordering it as int, char, char would give 8 bytes.' }),
      W(10, 'Explain malloc, calloc, realloc and free. Write a program that allocates an m × n matrix dynamically and frees it.', 'Dynamic memory-র চারটি ফাংশন বোঝাও, 2-D array বানিয়ে আবার ছাড়ো।',
        'Dynamic memory is taken from the **heap** at run time, when the size is not known at compile time. It stays allocated until it is released.',
        'হোটেলের রুম: `malloc` চাবি দেয়, `free` চাবি ফেরত। চাবি হারালে রুম আটকে থাকে, সেটাই **memory leak**।',
        { tb: [['Function', 'Purpose', 'Contents'], ['malloc(size)', 'Allocates one block', 'Uninitialised'], ['calloc(n, size)', 'Allocates n items', 'Set to zero'], ['realloc(p, size)', 'Resizes a block; it may move', 'Old data is kept'], ['free(p)', 'Releases a block', 'Must not be used again']],
          prog: `#include <stdio.h>
#include <stdlib.h>
int main() {
    int m = 2, n = 3;
    int **a = (int **)malloc(m * sizeof(int *));
    if (a == NULL) return 1;
    for (int i = 0; i < m; i++) {
        a[i] = (int *)calloc(n, sizeof(int));
        if (a[i] == NULL) return 1;
    }
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++) a[i][j] = i * n + j;
    for (int i = 0; i < m; i++) {
        for (int j = 0; j < n; j++) printf("%d ", a[i][j]);
        printf("\\n");
    }
    for (int i = 0; i < m; i++) free(a[i]);   // rows first
    free(a);                                  // then the row pointers
    return 0;
}`, out: '0 1 2\n3 4 5', end: 'Common errors: a memory leak (never freed), a dangling pointer (used after free), a double free, and not checking for NULL.' }),
      W(5, 'Write a C program that writes numbers to a file, reads them back and prints their sum. Why must fopen be checked?', 'ফাইলে সংখ্যা লিখে আবার পড়ে যোগফল বের করো। fopen কেন যাচাই করবে?',
        '`fopen` returns NULL if the file cannot be opened, for example because it does not exist or permission is denied. Using a NULL file pointer crashes the program. The loop tests the return value of `fscanf`, which is the number of items read. Looping on `!feof(fp)` is a classic mistake, because it processes the last item twice.',
        'দরজা খুলল কিনা না দেখে ঢুকতে যেও না। আর `feof` দিয়ে লুপ চালালে শেষ সংখ্যা দুবার গোনা হয়, এটা পরীক্ষকের প্রিয় জায়গা।',
        { prog: `#include <stdio.h>
int main() {
    FILE *fp = fopen("marks.txt", "w");
    if (fp == NULL) { printf("Cannot open file\\n"); return 1; }
    for (int i = 1; i <= 5; i++) fprintf(fp, "%d\\n", i * 10);
    fclose(fp);

    fp = fopen("marks.txt", "r");
    if (fp == NULL) { printf("Cannot open file\\n"); return 1; }
    int x, sum = 0;
    while (fscanf(fp, "%d", &x) == 1) sum += x;
    fclose(fp);
    printf("Sum = %d\\n", sum);
    return 0;
}`, out: 'Sum = 150' }),
      W(5, 'What are storage classes in C? Compare auto, register, static and extern.', 'C-র storage class চারটির তুলনা করো।',
        'A storage class specifies the scope, lifetime, default value and linkage of a variable.',
        '**Scope** = কে দেখতে পায়। **Lifetime** = কতদিন বাঁচে। static local-এর scope ছোট, কিন্তু জীবন পুরো প্রোগ্রামজুড়ে।',
        { tb: [['Class', 'Lifetime', 'Scope', 'Default value'], ['auto', 'Until the block ends', 'Block', 'Garbage'], ['register', 'Until the block ends', 'Block', 'Garbage; its address cannot be taken in C'], ['static (local)', 'Whole program', 'Block', 'Zero'], ['static (global)', 'Whole program', 'That file only', 'Zero'], ['extern', 'Whole program', 'All files that declare it', 'Zero']] }),
      W(5, 'Find the output and explain the problem with the macro. How would you correct it?', 'আউটপুট কী? Macro-র সমস্যা কোথায়, ঠিক করবে কীভাবে?',
        'A macro is replaced as **text** before compilation. `SQ(3+1)` becomes `3+1*3+1`, which is 7, not 16. With every parameter and the whole body in brackets, `SQ2(3+1)` becomes `((3+1)*(3+1))` = 16.',
        'Macro হিসাব করে না, শুধু কপি-পেস্ট করে। তাই সবখানে বন্ধনী।',
        { code: `#include <stdio.h>
#define SQ(x) x*x
#define SQ2(x) ((x)*(x))
int main() {
    printf("%d %d\\n", SQ(3+1), SQ2(3+1));
    return 0;
}`, out: '7 16', end: 'Even the corrected macro is unsafe for `SQ2(i++)`, because i is incremented twice. An inline function is type-checked and evaluates its argument once, so it is the better choice in C++.' })
    ],
    viva: [
      V('What is a pointer?', 'A variable that stores the address of another object. Its type tells the compiler how many bytes to read and how far to move in pointer arithmetic.', 'বাড়ি নয়, বাড়ির **ঠিকানা** লেখা চিরকুট।', ['What is the size of a pointer?', 'It depends on the platform, not on the type pointed to: usually 8 bytes on a 64-bit system and 4 bytes on a 32-bit one.']),
      V('Is an array the same as a pointer?', 'No. An array is a block of elements; a pointer is a variable holding an address. In most expressions the array name is converted to a pointer to its first element, but sizeof gives the size of the whole array, and the name cannot be reassigned.', 'অ্যারের নাম ঠিকানার মতো আচরণ করে, কিন্তু সে নিজে pointer নয়।', ['What happens when an array is passed to a function?', 'Only a pointer to its first element is passed, so the function cannot find the length with sizeof. We pass the length separately.']),
      V('What is the difference between NULL, dangling, wild and void pointers?', 'NULL points to nothing. Dangling points to memory that has been released. Wild has not been initialised. A void pointer is generic and must be converted before it is dereferenced.', 'ঠিকানা নেই, বাড়ি ভেঙে গেছে, ঠিকানা আন্দাজে লেখা, আর যেকোনো বাড়ির ঠিকানা।'),
      V('What is the value of i after i = i++ + ++i?', 'It is undefined behaviour in C, because i is modified more than once without a sequence point. The correct answer is that no output can be predicted.', 'সংখ্যা বলতে যেও না। **"Undefined behaviour"** বলাটাই সঠিক উত্তর।'),
      V('What is the difference between the stack and the heap in memory?', 'The stack holds local variables and return addresses; it is managed automatically and is limited in size. The heap holds dynamically allocated memory, which the programmer must release.', 'Stack = টেবিল, কাজ শেষে আপনিই খালি। Heap = গুদাম, নিজে খালি করতে হয়।', ['What are the other segments of a program?', 'The text segment holds the code, the data segment holds initialised globals and statics, and the BSS holds uninitialised ones.']),
      V('What is the difference between malloc and new?', 'malloc is a library function that returns raw memory. new is a C++ operator that allocates memory, calls the constructor and returns the right type. On failure, malloc returns NULL, while new throws std::bad_alloc.', 'malloc শুধু জমি দেয়, new জমিতে **বাড়ি বানিয়ে** দেয়।', ['Can you free memory from new with free()?', 'No. It must be released with delete, or delete[] for arrays. Mixing them is undefined behaviour.']),
      V('What are the steps from a C source file to an executable?', 'Preprocessing, compilation to assembly, assembly to object code, and linking with libraries.', 'চার ধাপ: সাজাও, অনুবাদ করো, যন্ত্রভাষায় নাও, জোড়া দাও।', ['Which step reports an undefined reference?', 'The linker, when a function is declared and called but its definition is not found.']),
      V('Why is the return type of main int?', 'It returns a status to the operating system. Zero means success, and a non-zero value means an error.', '০ মানে "সব ঠিক আছে"।'),
      V('What is the difference between ++i and i++?', '++i increments and gives the new value. i++ gives the old value and then increments. For C++ iterators, ++i can be cheaper because it makes no copy.', 'আগে বাড়িয়ে দাও, নাকি দিয়ে তারপর বাড়াও।'),
      V('What does const int *p mean, compared with int * const p?', 'In the first, the integer cannot be changed through p, but p can move. In the second, p cannot move, but the integer can be changed.', 'ডান থেকে বাঁয়ে পড়ো: `* const p` মানে p নিজে স্থির।'),
      V('When would you use recursion instead of a loop?', 'When the problem is naturally recursive, such as tree traversal or divide and conquer. A loop is better for simple repetition, because recursion uses stack space for every call.', 'গাছে চড়তে recursion, সোজা রাস্তায় loop।', ['What is tail recursion?', 'The recursive call is the last action, so a compiler can reuse the same stack frame and turn it into a loop.']),
      V('Why can a float comparison such as 0.1 + 0.2 == 0.3 fail?', 'These decimals have no exact binary representation, so small rounding errors remain. We compare the absolute difference with a small tolerance instead.', '১/৩ যেমন দশমিকে শেষ হয় না, ০.১ তেমনি বাইনারিতে শেষ হয় না।')
    ] },

  { id: 'oop', icon: '🧩', title: { bn: 'Object-Oriented Programming', en: 'Object-Oriented Programming' },
    map: ['Four principles', 'Constructor, destructor', 'Polymorphism, virtual function', 'Abstract class, interface', 'Operator overloading', 'Templates, exceptions'],
    written: [
      W(10, 'Explain the four basic principles of object-oriented programming with examples.', 'OOP-র চারটি মূল নীতি উদাহরণসহ বোঝাও।',
        'OOP organises a program as objects that combine data and the functions that work on it.',
        'ATM মেশিন ভাবো: ভেতরের যন্ত্র লুকানো (encapsulation), শুধু কয়েকটা বোতাম দেখা যায় (abstraction)।',
        { tb: [['Principle', 'Meaning', 'Example'], ['Encapsulation', 'Keep data and methods together and restrict direct access', 'A private balance changed only by deposit() and withdraw()'], ['Abstraction', 'Show what an object does and hide how', 'shape.area() without knowing the formula'], ['Inheritance', 'A class reuses and extends another: an "is-a" relation', 'SavingsAccount is an Account'], ['Polymorphism', 'One interface, many forms', 'The same area() call works for Circle and Square']], end: 'Benefits: reuse, easier maintenance, and changes that stay inside one class.' }),
      W(10, 'What is a virtual function? Find the output of the program and explain the difference between static and dynamic binding.', 'Virtual function কী? আউটপুট বের করো, static ও dynamic binding বোঝাও।',
        'A virtual function is a member function that is selected at **run time** by the actual type of the object, not by the type of the pointer.',
        'Pointer-এর ধরন Base হলেও বাক্সের ভেতরে Derived। virtual থাকলে C++ **বাক্স খুলে** দেখে, না থাকলে শুধু বাইরের লেবেল দেখে।',
        { code: `#include <iostream>
using namespace std;
class Base {
public:
    void show() { cout << "Base show" << endl; }
    virtual void print() { cout << "Base print" << endl; }
    virtual ~Base() {}
};
class Derived : public Base {
public:
    void show() { cout << "Derived show" << endl; }
    void print() override { cout << "Derived print" << endl; }
};
int main() {
    Base *b = new Derived();
    b->show();
    b->print();
    delete b;
}`, out: 'Base show\nDerived print', tb: [['', 'Static binding', 'Dynamic binding'], ['Decided', 'At compile time', 'At run time'], ['Based on', 'Type of the pointer', 'Type of the object'], ['Used for', 'Normal functions, overloading', 'Virtual functions'], ['Cost', 'None', 'One lookup in the vtable']], end: 'Compilers usually implement it with a **virtual table** for each class and a hidden pointer to it (vptr) in each object.' }),
      W(5, 'Find the output and state the rule for the order of constructor and destructor calls.', 'Constructor আর destructor কোন ক্রমে চলে? আউটপুট বের করো।',
        'The base class is constructed first, then the member objects in the order of declaration, and then the body of the derived constructor. Destructors run in exactly the **reverse** order.',
        'বাড়ি বানাতে আগে ভিত, পরে আসবাব, পরে রং। ভাঙতে গেলে উল্টো দিক থেকে।',
        { code: `#include <iostream>
using namespace std;
struct Part { Part() { cout << "P "; } ~Part() { cout << "~P "; } };
struct Base { Base() { cout << "B "; } ~Base() { cout << "~B "; } };
struct Derived : Base {
    Part p;
    Derived() { cout << "D "; }
    ~Derived() { cout << "~D "; }
};
int main() {
    { Derived d; }
    cout << endl;
}`, out: 'B P D ~D ~P ~B' }),
      W(5, 'Compare an abstract class with an interface. Write an abstract class Shape and two classes derived from it.', 'Abstract class আর interface-এর তুলনা; Shape-এর উদাহরণ লেখো।',
        'An abstract class cannot be instantiated; it may contain both implemented and unimplemented methods, as well as data. An interface lists operations that a class promises to provide. Java has an `interface` keyword; in C++ an interface is a class that has only pure virtual functions.',
        'Abstract class = অর্ধেক তৈরি বাড়ি। Interface = শুধু চুক্তিপত্র: "এই কাজগুলো করতে পারতেই হবে।"',
        { prog: `#include <iostream>
using namespace std;
class Shape {
public:
    virtual double area() const = 0;   // pure virtual
    virtual ~Shape() {}
};
class Rectangle : public Shape {
    double w, h;
public:
    Rectangle(double w, double h) : w(w), h(h) {}
    double area() const override { return w * h; }
};
class Circle : public Shape {
    double r;
public:
    Circle(double r) : r(r) {}
    double area() const override { return 3.14 * r * r; }
};
int main() {
    Rectangle r(3, 4);
    Circle c(10);
    const Shape *shapes[] = {&r, &c};
    for (const Shape *s : shapes) cout << s->area() << endl;
}`, out: '12\n314', tb: [['', 'Abstract class (Java)', 'Interface (Java)'], ['Inheritance', 'A class extends only one', 'A class can implement many'], ['Fields', 'Any', 'Only public static final constants'], ['Constructor', 'Yes', 'No'], ['Methods', 'Abstract and concrete', 'Abstract; default and static since Java 8'], ['Use', 'Related classes that share code', 'Unrelated classes that share an ability']] }),
      W(5, 'Distinguish between function overloading and function overriding.', 'Overloading আর overriding-এর পার্থক্য লেখো।',
        '**Overloading** gives one name to several functions with different parameter lists. **Overriding** redefines a virtual function of the base class in a derived class, with the same signature.',
        'Overloading = একই নামের দুজন, বাবার নাম আলাদা। Overriding = বাবার দোকান ছেলে নিজের মতো চালায়।',
        { tb: [['', 'Overloading', 'Overriding'], ['Where', 'Same scope, usually one class', 'Base and derived classes'], ['Parameters', 'Must differ', 'Must be the same'], ['Return type', 'Cannot be the only difference', 'Same, or covariant'], ['Binding', 'Compile time', 'Run time'], ['Needs inheritance', 'No', 'Yes']] }),
      W(10, 'Write a class Complex that overloads +, == and << for complex numbers. Which operators cannot be overloaded?', 'Complex ক্লাসে +, ==, << overload করো। কোন অপারেটর overload করা যায় না?',
        'Operator overloading gives an operator a meaning for user-defined types. `<<` is written as a non-member function, because its left operand is an ostream, not a Complex.',
        '`a + b` আসলে একটা ফাংশন কল: `a.operator+(b)`।',
        { prog: `#include <iostream>
using namespace std;
class Complex {
    double re, im;
public:
    Complex(double r = 0, double i = 0) : re(r), im(i) {}
    Complex operator+(const Complex &o) const { return Complex(re + o.re, im + o.im); }
    bool operator==(const Complex &o) const { return re == o.re && im == o.im; }
    friend ostream &operator<<(ostream &os, const Complex &c) {
        return os << c.re << (c.im < 0 ? "-" : "+") << (c.im < 0 ? -c.im : c.im) << "i";
    }
};
int main() {
    Complex a(2, 3), b(1, -5);
    cout << a + b << endl;
    cout << (a == b) << " " << (a + b == Complex(3, -2)) << endl;
}`, out: '3-2i\n0 1', end: 'These cannot be overloaded: `::`, `.`, `.*`, `?:` and `sizeof`. Overloading cannot change the precedence or the number of operands of an operator.' }),
      W(5, 'What is the diamond problem? How does C++ solve it, and how does Java avoid it?', 'Diamond problem কী? C++ আর Java কীভাবে সামলায়?',
        'If B and C both inherit from A, and D inherits from B and C, then D contains **two copies** of A, and a call to a member of A is ambiguous. C++ solves this with **virtual inheritance**, which keeps one shared copy of A.',
        'মা আর বাবা দুজনেই দাদুর একই ঘড়ির কথা বলছে। ঘড়ি দুটো না একটা? virtual বললে একটাই।',
        { prog: `#include <iostream>
using namespace std;
struct A { int x = 5; };
struct B : virtual A {};
struct C : virtual A {};
struct D : B, C {};
int main() {
    D d;
    d.x = 9;                                  // not ambiguous
    cout << d.B::x << " " << d.C::x << endl;  // one shared copy
}`, out: '9 9', end: 'Java does not allow a class to extend more than one class. It allows several interfaces; if two of them give the same default method, the class must override it.' }),
      W(10, 'What is the difference between a shallow and a deep copy? State the rule of three and write a class that follows it.', 'Shallow আর deep copy-র পার্থক্য কী? Rule of three মেনে ক্লাস লেখো।',
        'A shallow copy copies the pointer, so two objects share one block: a change in one appears in the other, and the block is freed twice. A deep copy allocates new memory and copies the contents. **Rule of three:** if a class needs a destructor, a copy constructor or a copy assignment operator, it almost certainly needs all three.',
        'Shallow = একই ঘরের দুটো চাবি, একজন ঘর ভাঙলে অন্যজন বিপদে। Deep = হুবহু আরেকটা ঘর।',
        { prog: `#include <cstring>
#include <iostream>
using namespace std;
class Text {
    char *s;
public:
    Text(const char *t) { s = new char[strlen(t) + 1]; strcpy(s, t); }
    Text(const Text &o) { s = new char[strlen(o.s) + 1]; strcpy(s, o.s); }
    Text &operator=(const Text &o) {
        if (this != &o) {                      // self-assignment check
            char *t = new char[strlen(o.s) + 1];
            strcpy(t, o.s);
            delete[] s;
            s = t;
        }
        return *this;
    }
    ~Text() { delete[] s; }
    void set(int i, char c) { s[i] = c; }
    void print() const { cout << s << endl; }
};
int main() {
    Text a("cat"), b = a, c("x");
    c = a;
    a.set(0, 'b');
    a.print(); b.print(); c.print();
}`, out: 'bat\ncat\ncat', end: 'Since C++11, adding the move constructor and the move assignment operator gives the rule of five. Using std::string avoids the problem altogether.' }),
      W(5, 'Write a function template that returns the larger of two values. Show exception handling with an example.', 'Template দিয়ে বড় মান ফেরাও; exception handling-এর উদাহরণ দাও।',
        'A **template** is a pattern from which the compiler generates a function or class for each type used. An **exception** separates error handling from normal code: `throw` signals an error, `try` marks the code to watch, and `catch` handles it.',
        'Template = পিঠার ছাঁচ, যেকোনো ময়দা দাও। Exception = বিপদ ঘণ্টা, যে সামলাতে পারে তার কাছে পৌঁছায়।',
        { prog: `#include <iostream>
#include <stdexcept>
using namespace std;
template <typename T>
T larger(T a, T b) { return a > b ? a : b; }
double divide(double a, double b) {
    if (b == 0) throw invalid_argument("division by zero");
    return a / b;
}
int main() {
    cout << larger(3, 8) << " " << larger(2.5, 1.5) << " " << larger('a', 'z') << endl;
    try {
        cout << divide(9, 2) << endl;
        cout << divide(1, 0) << endl;
    } catch (const exception &e) {
        cout << "Error: " << e.what() << endl;
    }
}`, out: '8 2.5 z\n4.5\nError: division by zero' })
    ],
    viva: [
      V('What is the difference between a class and an object?', 'A class is a blueprint that defines data and behaviour. An object is an instance of it, with its own state in memory.', 'ক্লাস = বাড়ির নকশা, অবজেক্ট = সেই নকশায় বানানো বাড়ি।'),
      V('What is the difference between encapsulation and abstraction?', 'Encapsulation bundles the data with its methods and controls access. Abstraction shows only the essential features and hides the complexity. Encapsulation is one way to achieve abstraction.', 'একটা **কীভাবে লুকাব**, অন্যটা **কী দেখাব**।'),
      V('Why should a base class have a virtual destructor?', 'If a derived object is deleted through a base pointer and the destructor is not virtual, this is undefined behaviour. Usually the derived destructor is not called and its resources leak.', 'ভাঙার সময়ও আসল জিনিসটা কী সেটা জানতে হয়।', ['Can a constructor be virtual?', 'Not in C++. The exact type must be known to create an object, and the virtual mechanism is set up only during construction.']),
      V('What is the difference between public, protected and private?', 'Private members are accessible only in the class and its friends. Protected members are also accessible in derived classes. Public members are accessible everywhere.', 'নিজের ডায়েরি, পরিবারের অ্যালবাম, ফেসবুক পোস্ট।', ['What is the default access in a C++ class and struct?', 'Private in a class, public in a struct.']),
      V('Composition or inheritance: which do you prefer?', 'Inheritance for a true "is-a" relation, composition for "has-a". Composition is often preferred because it couples classes less tightly and can be changed at run time.', 'গাড়ি একটা যানবাহন (is-a), গাড়ির একটা ইঞ্জিন **আছে** (has-a)।'),
      V('What is a constructor, and how does it differ from a normal method?', 'It initialises an object when it is created. It has the same name as the class, has no return type, and is called automatically.', 'জন্মের সময় একবারই চলে।', ['What is a copy constructor?', 'A constructor that creates an object from another object of the same class. Its parameter must be a reference, otherwise making the copy would call it again without end.']),
      V('What is a friend function? Does it break encapsulation?', 'A non-member function that can access private members because the class declares it as a friend. It loosens encapsulation, but in a controlled way, since only the class can grant it.', 'বন্ধুকে ঘরের চাবি দেওয়া, তবে চাবি দাও তুমিই।'),
      V('What does static mean for a class member?', 'A static data member is shared by all objects of the class. A static member function belongs to the class, has no this pointer, and can access only static members directly.', 'ক্লাসের সবার জন্য একটাই নোটিশ বোর্ড।'),
      V('What are the SOLID principles?', 'Single responsibility, open–closed, Liskov substitution, interface segregation and dependency inversion. They are guidelines for code that is easy to change.', 'পাঁচটার অন্তত দুটো উদাহরণসহ বলতে পারলে বোর্ড খুশি।', ['Explain Liskov substitution.', 'An object of a derived class must be usable wherever the base class is expected, without breaking the program. A Square that inherits from a resizable Rectangle is the classic violation.']),
      V('Does Java support pass by reference?', 'No. Java always passes by value. For objects, the value passed is a copy of the reference, so the method can change the object but cannot make the caller\'s variable refer to another object.', 'ঠিকানার ফটোকপি পায়: সেই বাড়িতে ঢুকে বদলাতে পারে, তোমার ঠিকানা-লেখা কাগজ বদলাতে পারে না।'),
      V('Why is C++ not called a purely object-oriented language?', 'It has primitive types, global functions and a main function outside any class, and OOP is optional. It is a multi-paradigm language.', 'চাইলে পুরো প্রোগ্রাম ক্লাস ছাড়াই লেখা যায়।', ['Is Java purely object-oriented?', 'Strictly no, because it has primitive types such as int and also static members.']),
      V('What is the Singleton pattern?', 'It ensures that a class has only one instance and gives global access to it, usually with a private constructor and a static method. It is used for configuration or logging, but overuse makes testing harder.', 'পুরো দেশে একজনই প্রধান নির্বাচন কমিশনার, সবাই তাঁর কাছেই যায়।')
    ] },

  { id: 'dm', icon: '🔢', title: { bn: 'Discrete Mathematics', en: 'Discrete Mathematics' },
    map: ['Propositional and predicate logic', 'Sets, relations, functions', 'Induction', 'Counting', 'Recurrence relations', 'Graph theory'],
    written: [
      W(5, 'Show by a truth table that p → q ≡ ¬p ∨ q. Is (p ∧ (p → q)) → q a tautology?', 'Truth table দিয়ে প্রমাণ করো। শেষেরটা কি tautology?',
        'The columns for p → q and ¬p ∨ q are identical, so the two are logically equivalent. The last column is true in every row, so the statement is a **tautology**. It is the rule of inference called modus ponens.',
        '"বৃষ্টি হলে ছাতা নেব": মিথ্যা হয় শুধু তখন, যখন বৃষ্টি হলো অথচ ছাতা নিলাম না। বৃষ্টি না হলে কথা ভাঙেনি।',
        { tb: [['p', 'q', 'p → q', '¬p ∨ q', 'p ∧ (p → q)', '(p ∧ (p → q)) → q'], ['T', 'T', 'T', 'T', 'T', 'T'], ['T', 'F', 'F', 'F', 'F', 'T'], ['F', 'T', 'T', 'T', 'F', 'T'], ['F', 'F', 'T', 'T', 'F', 'T']] }),
      W(5, 'Prove by mathematical induction that n³ − n is divisible by 3 for every integer n ≥ 0.', 'গাণিতিক আরোহে প্রমাণ করো।',
        'Let P(n) be the statement "3 divides n³ − n".',
        'ডমিনো: প্রথমটা পড়ে, আর একটা পড়লে পরেরটাও পড়ে। তাহলে সব পড়বে।',
        { ls: ['Base case: for n = 0, 0³ − 0 = 0, which is divisible by 3.', 'Inductive hypothesis: assume k³ − k = 3m for some integer m.', 'Inductive step: (k + 1)³ − (k + 1) = k³ + 3k² + 3k + 1 − k − 1 = (k³ − k) + 3(k² + k) = 3(m + k² + k), which is divisible by 3.'], end: 'By induction, P(n) holds for all n ≥ 0. ∎' }),
      W(10, 'Define reflexive, symmetric and transitive relations. Show that "a ≡ b (mod 3)" is an equivalence relation on the integers and find its equivalence classes.', 'তিন ধরনের relation-এর সংজ্ঞা; mod 3 সমতা একটা equivalence relation দেখাও।',
        'Let a R b mean that 3 divides a − b.',
        'সম্পর্ক পুরো জগৎটাকে আলাদা আলাদা দলে ভাগ করে; কেউ দুই দলে নেই, কেউ বাদও নেই।',
        { ls: ['Reflexive (a R a for all a): a − a = 0, and 3 divides 0.', 'Symmetric (a R b implies b R a): if a − b = 3k, then b − a = 3(−k).', 'Transitive (a R b and b R c imply a R c): if a − b = 3k and b − c = 3m, then a − c = 3(k + m).'], end: 'So R is an equivalence relation. The classes are [0] = {…, −3, 0, 3, 6, …}, [1] = {…, −2, 1, 4, 7, …} and [2] = {…, −1, 2, 5, 8, …}. They form a **partition** of the integers.' }),
      W(5, 'How many integers from 1 to 1000 are divisible by 3 or 5? How many are divisible by neither?', '১ থেকে ১০০০-এর মধ্যে কয়টি ৩ বা ৫ দিয়ে বিভাজ্য? কোনোটাই দিয়ে নয় কয়টি?',
        'By the **inclusion–exclusion principle**, |A ∪ B| = |A| + |B| − |A ∩ B|. Here |A| = ⌊1000/3⌋ = 333, |B| = ⌊1000/5⌋ = 200 and |A ∩ B| = ⌊1000/15⌋ = 66. So |A ∪ B| = 333 + 200 − 66 = **467**, and the number divisible by neither is 1000 − 467 = **533**.',
        'যারা দুই দলেই আছে তাদের দুবার গোনা হয়েছে, তাই একবার বাদ দাও।',
        { prog: `#include <cstdio>
int main() {
    int either = 0;
    for (int i = 1; i <= 1000; i++) if (i % 3 == 0 || i % 5 == 0) either++;
    printf("%d %d\\n", either, 1000 - either);
}`, out: '467 533' }),
      W(10, 'Solve the recurrence relation aₙ = 5aₙ₋₁ − 6aₙ₋₂ with a₀ = 1 and a₁ = 0.', 'Recurrence relation সমাধান করো।',
        'This is a linear homogeneous recurrence with constant coefficients.',
        'ধরে নাও উত্তর rⁿ ধাঁচের। তাতে একটা দ্বিঘাত সমীকরণ আসে; মূল দুটো পেলে শুরুর মান দিয়ে সহগ বের করো।',
        { ls: ['Characteristic equation: r² − 5r + 6 = 0, so (r − 2)(r − 3) = 0 and r = 2, 3.', 'General solution: aₙ = A·2ⁿ + B·3ⁿ.', 'From a₀: A + B = 1. From a₁: 2A + 3B = 0. Hence A = 3 and B = −2.'], end: '**aₙ = 3·2ⁿ − 2·3ⁿ.** Check: a₂ = 12 − 18 = −6, and the recurrence gives 5(0) − 6(1) = −6. ✓ If the characteristic equation had a repeated root r, the solution would be (A + Bn)rⁿ.',
          prog: `#include <cstdio>
int main() {
    long a[8] = {1, 0}, p2 = 1, p3 = 1;
    for (int n = 2; n < 8; n++) a[n] = 5 * a[n - 1] - 6 * a[n - 2];
    bool same = true;
    for (int n = 0; n < 8; n++, p2 *= 2, p3 *= 3) same = same && a[n] == 3 * p2 - 2 * p3;
    printf("%ld %ld %s\\n", a[2], a[3], same ? "formula matches" : "wrong");
}`, out: '-6 -30 formula matches' }),
      W(5, 'Define injective, surjective and bijective functions. Classify f(x) = 2x + 1 as a function from Z to Z and from R to R.', 'তিন ধরনের ফাংশনের সংজ্ঞা; f(x) = 2x + 1 কোনটা?',
        'f is **injective** (one-to-one) if f(a) = f(b) implies a = b. It is **surjective** (onto) if every element of the codomain is the image of some element. It is **bijective** if it is both, and only then does it have an inverse.',
        'Injective: দুই ছাত্রের এক রোল নয়। Surjective: কোনো রোল খালি নেই। একই সূত্র, কিন্তু কোন সেটে কাজ করছে তাতে উত্তর বদলায়।',
        { end: 'If 2a + 1 = 2b + 1 then a = b, so f is injective on both sets. On Z it is not surjective, because 2 is not the image of any integer. On R it is surjective, because y = f((y − 1)/2). So f is bijective on R but only injective on Z.' }),
      W(10, 'State and prove the handshaking lemma. State the conditions for an Euler circuit and an Euler path. How does a Hamiltonian cycle differ?', 'Handshaking lemma প্রমাণ করো; Euler circuit ও path-এর শর্ত; Hamiltonian cycle কীভাবে আলাদা?',
        '**Handshaking lemma:** in an undirected graph, the sum of the degrees of all vertices is 2|E|. **Proof:** each edge has two ends, so it adds exactly 2 to the sum (a loop adds 2 to one vertex). ∎ It follows that the number of vertices of odd degree is even.',
        'প্রতি হ্যান্ডশেকে দুটো হাত। Euler = সব **রাস্তা** একবার (ঝাড়ুদার), Hamilton = সব **বাড়ি** একবার (ডাকপিয়ন)।',
        { tb: [['', 'Euler', 'Hamiltonian'], ['Visits once', 'Every edge', 'Every vertex'], ['Circuit exists when', 'The graph is connected and every degree is even', 'No simple necessary and sufficient condition is known'], ['Open path exists when', 'Connected, with exactly two vertices of odd degree', 'Same difficulty'], ['Finding it', 'O(E), by Hierholzer\'s algorithm', 'NP-complete']], end: 'A sufficient condition is **Dirac\'s theorem**: a simple graph with n ≥ 3 vertices has a Hamiltonian cycle if every degree is at least n/2.' }),
      W(10, 'What is a partial order? Show that divisibility is a partial order on D = {1, 2, 3, 4, 6, 12}, describe its Hasse diagram and decide whether it is a lattice.', 'Partial order কী? 12-এর উৎপাদকগুলোতে দেখাও; Hasse diagram; এটা কি lattice?',
        'A partial order is a relation that is reflexive, **antisymmetric** and transitive. Divisibility qualifies: a | a; if a | b and b | a, then a = b for positive integers; and if a | b and b | c, then a | c.',
        'সবাই সবার সাথে তুলনীয় নয়: ৪ আর ৬ কেউ কাউকে ভাগ করে না। তাই "partial"। Hasse diagram-এ শুধু সরাসরি ধাপগুলো আঁকো।',
        { ls: ['Hasse diagram, bottom to top: 1 is at the bottom.', '1 is joined to 2 and 3.', '2 is joined to 4 and 6, and 3 is joined to 6.', '4 and 6 are joined to 12 at the top.'], end: 'It is a **lattice**, because every pair has a greatest lower bound, the gcd, and a least upper bound, the lcm, and both stay in D. For example, for 4 and 6: gcd = 2 and lcm = 12.' }),
      W(5, 'In how many ways can the letters of MISSISSIPPI be arranged? In how many are the four S\'s together?', 'MISSISSIPPI কতভাবে সাজানো যায়? চারটি S একসাথে থাকলে?',
        'There are 11 letters: M 1, I 4, S 4, P 2. The number of arrangements is 11! / (4!·4!·2!) = 39916800 / 1152 = **34650**. With the four S\'s treated as one block there are 8 items with I repeated 4 times and P twice: 8! / (4!·2!) = **840**.',
        'একই রকম অক্ষর নিজেদের মধ্যে জায়গা বদলালে নতুন শব্দ হয় না, তাই ভাগ দাও।',
        { prog: `#include <algorithm>
#include <iostream>
using namespace std;
int main() {
    string s = "MISSISSIPPI";
    sort(s.begin(), s.end());
    int all = 0, together = 0;
    do {
        all++;
        if (s.find("SSSS") != string::npos) together++;
    } while (next_permutation(s.begin(), s.end()));
    cout << all << " " << together << endl;
}`, out: '34650 840' })
    ],
    viva: [
      V('What is discrete mathematics, and why does a computer scientist need it?', 'It studies countable, separate structures such as integers, graphs and logic. Computers work with discrete data, so it underlies algorithms, databases, networks and cryptography.', 'ঘড়ির কাঁটা নয়, ডিজিটাল ঘড়ি: ধাপে ধাপে।', ['Give one direct use in databases.', 'The relational model is based on set theory and relations, and a WHERE clause is predicate logic.']),
      V('What is the negation of "Every student passed"?', '"At least one student did not pass." Formally, ¬∀x P(x) ≡ ∃x ¬P(x).', '"কেউই পাশ করেনি" বললে ভুল। একজন ফেল করলেই কথাটা মিথ্যা।', ['And the negation of "Some student passed"?', '"No student passed", that is, ∀x ¬P(x).']),
      V('What are the converse, inverse and contrapositive of p → q?', 'Converse: q → p. Inverse: ¬p → ¬q. Contrapositive: ¬q → ¬p. Only the contrapositive is equivalent to the original.', 'পরীক্ষায় যেটা প্রমাণ করা কঠিন, তার contrapositive প্রায়ই সহজ।'),
      V('State the pigeonhole principle with an example.', 'If n + 1 objects are put into n boxes, some box holds at least two. Among 13 people, at least two were born in the same month.', 'খোপের চেয়ে পায়রা বেশি হলে কেউ না কেউ ভাগাভাগি করবেই।', ['Use it to say something about hashing.', 'If there are more possible keys than slots, collisions cannot be avoided.']),
      V('What is the difference between strong and weak induction?', 'Weak induction assumes only P(k) to prove P(k + 1). Strong induction assumes P(j) for every j up to k. They are logically equivalent, but strong induction is more convenient for problems such as prime factorisation.', 'শুধু আগেরজনের সাহায্য, নাকি আগের **সবার** সাহায্য।'),
      V('What is the difference between a permutation and a combination?', 'In a permutation order matters: nPr = n!/(n − r)!. In a combination it does not: nCr = n!/(r!(n − r)!).', 'সভাপতি-সম্পাদক বাছাই permutation, দুজনের কমিটি combination।'),
      V('How many subsets does a set with n elements have?', '2ⁿ, because each element is either in or out. The set of all subsets is the power set.', 'প্রত্যেকের সামনে দুটো দরজা: আছি, নেই।', ['How many relations are there on a set of n elements?', '2 to the power n², because a relation is any subset of the n² ordered pairs.']),
      V('What is a planar graph?', "A graph that can be drawn on a plane without edges crossing. For a connected planar graph, Euler's formula is V − E + F = 2. K₅ and K₃,₃ are not planar.", 'বোর্ডে এমনভাবে আঁকা যায় যাতে তারে তারে কাটাকাটি নেই।'),
      V('What is the chromatic number of a graph?', 'The minimum number of colours needed so that adjacent vertices differ. It is 2 for a bipartite graph with at least one edge, and n for Kₙ. By the four-colour theorem, it is at most 4 for planar graphs.', 'পরীক্ষার রুটিন বানানো আসলে রং করা: একই ছাত্রের দুই পরীক্ষা এক রঙে নয়।'),
      V('Can a relation be both symmetric and antisymmetric?', 'Yes. The equality relation is both, and so is the empty relation.', 'Antisymmetric মানে "symmetric নয়" না, এটা ফাঁদ।'),
      V('What is the difference between countable and uncountable sets?', "A countable set can be listed, that is, it is finite or matched one-to-one with the natural numbers. The integers and the rationals are countable; the real numbers are not, by Cantor's diagonal argument.", 'তালিকা করে শেষ না হলেও, প্রত্যেকের একটা সিরিয়াল নম্বর দেওয়া গেলে countable।'),
      V('What is a generating function?', 'A power series whose coefficients are the terms of a sequence. It turns counting problems and recurrences into algebra. For the sequence 1, 1, 1, … it is 1/(1 − x).', 'পুরো ধারাকে একটা কাপড়ের দড়িতে ঝুলিয়ে রাখা, xⁿ হলো ক্লিপ।')
    ] },

  { id: 'se', icon: '🏗️', title: { bn: 'Software Engineering', en: 'Software Engineering' },
    map: ['Process models', 'Requirements, SRS', 'Design, UML, patterns', 'Testing', 'Cost estimation', 'Quality, maintenance'],
    written: [
      W(10, 'What is the software development life cycle? Explain the phases of the waterfall model with its advantages and disadvantages.', 'SDLC কী? Waterfall-এর ধাপ, সুবিধা-অসুবিধা লেখো।',
        'The SDLC is the set of activities by which software is planned, built, tested, delivered and maintained. In the **waterfall model** each phase finishes before the next one begins.',
        'ঝরনার পানি ওপরে ফেরে না। ভবন বানানোর মতো: ছাদ ঢালাইয়ের পর "ভিতটা অন্যরকম চাই" বলা যায় না।',
        { ls: ['Requirements analysis: what the system must do, recorded in the SRS.', 'System and software design: architecture, database and interfaces.', 'Implementation and unit testing.', 'Integration and system testing.', 'Operation and maintenance.'], tb: [['Advantages', 'Disadvantages'], ['Simple, with clear milestones', 'Changes are costly once a phase is closed'], ['Good documentation', 'Working software appears late'], ['Suits stable, well-understood requirements', 'Errors in requirements are found late']] }),
      W(10, 'Compare the waterfall, spiral and agile approaches. Describe the roles, events and artifacts of Scrum.', 'Waterfall, spiral, agile-এর তুলনা; Scrum বর্ণনা করো।',
        'The main difference is how each approach deals with change and risk.',
        'Waterfall = বিয়ের পুরো আয়োজন একবারে। Agile = প্রতি সপ্তাহে রান্না করে খাইয়ে জিজ্ঞেস করা, "লবণ ঠিক আছে?"',
        { tb: [['', 'Waterfall', 'Spiral', 'Agile'], ['Nature', 'Sequential', 'Iterative, driven by risk', 'Iterative and incremental'], ['Change', 'Difficult', 'Possible in each loop', 'Welcomed'], ['Customer', 'At the start and the end', 'At the end of each loop', 'Throughout'], ['Best for', 'Fixed requirements', 'Large, high-risk projects', 'Changing requirements']], ls: ['Roles: the Product Owner, the Scrum Master and the Developers.', 'Events: the Sprint (one month or less), Sprint Planning, the Daily Scrum (15 minutes), the Sprint Review and the Sprint Retrospective.', 'Artifacts: the Product Backlog, the Sprint Backlog and the Increment.'] }),
      W(10, 'Distinguish between functional and non-functional requirements. List some of each for a university result management system. What are the qualities of a good SRS?', 'Functional ও non-functional requirement; বিশ্ববিদ্যালয়ের রেজাল্ট সিস্টেমের উদাহরণ; ভালো SRS-এর গুণ।',
        'A **functional** requirement states what the system shall do. A **non-functional** requirement states how well it must do it, or a constraint on it.',
        'গাড়ি চলবে, থামবে = functional। ঘণ্টায় ১০০ কিমি, লিটারে ১৫ কিমি = non-functional।',
        { tb: [['Functional', 'Non-functional'], ['A teacher enters marks for a course', 'A result page loads within 2 seconds for 5000 users'], ['The system calculates GPA and CGPA', 'Only authorised users can change marks, and every change is logged'], ['A student views and downloads the transcript', 'The system is available 99.5% of the time'], ['The controller publishes the result', 'The interface is in Bangla and English']], end: 'A good SRS is correct, complete, unambiguous, consistent, verifiable, modifiable, traceable and ranked by importance. "The system shall be fast" is not verifiable; "within 2 seconds" is.' }),
      W(10, 'Compare black-box and white-box testing. Explain the levels of testing, and design boundary-value test cases for a mark that must be from 0 to 100.', 'Black-box ও white-box testing, testing-এর স্তর, আর ০–১০০ নম্বরের boundary value test।',
        '**Black-box** testing derives tests from the specification, without looking at the code. **White-box** testing derives them from the code, aiming to cover statements, branches or paths.',
        'ভুল বেশি থাকে সীমানায়: `<` নাকি `<=`? তাই ৫০ নয়, −১, ০, ১, ৯৯, ১০০, ১০১ পরীক্ষা করো।',
        { ls: ['Unit testing: one function or class.', 'Integration testing: the interfaces between modules.', 'System testing: the complete system against the SRS.', 'Acceptance testing: by the customer (alpha at the developer\'s site, beta at the user\'s).'], tb: [['Input', '−1', '0', '1', '99', '100', '101'], ['Expected', 'Reject', 'Accept', 'Accept', 'Accept', 'Accept', 'Reject']], end: '**Regression testing** repeats earlier tests after a change to confirm that nothing else has broken.' }),
      W(5, 'What is cyclomatic complexity? Find it for a program whose control-flow graph has 8 edges and 7 nodes, and for the function below.', 'Cyclomatic complexity কী? গ্রাফ ও নিচের ফাংশনের জন্য বের করো।',
        'It is the number of linearly independent paths through a program, and it gives the number of tests needed for basis-path testing. **V(G) = E − N + 2P**, where P is the number of connected components. It also equals the number of decisions + 1. For the graph: 8 − 7 + 2 = **3**. The function has one `for` and two `if` conditions, so V(G) = 3 + 1 = **4**.',
        'যত মোড়, তত আলাদা রাস্তা, তত বেশি পরীক্ষা। মোড় গোনো, এক যোগ করো।',
        { code: `#include <stdio.h>
int countPass(const int m[], int n) {
    int pass = 0;
    for (int i = 0; i < n; i++) {
        if (m[i] < 0) continue;
        if (m[i] >= 40) pass++;
    }
    return pass;
}
int main() {
    int m[] = {35, 40, -1, 78};
    printf("%d\\n", countPass(m, 4));
    return 0;
}`, out: '2', end: 'A common guideline (McCabe) is to keep V(G) at 10 or less for each module.' }),
      W(10, 'Explain the basic COCOMO model. Estimate the effort, development time and average staff for a 32 KLOC organic project.', 'Basic COCOMO বোঝাও; 32 KLOC organic প্রজেক্টের হিসাব করো।',
        'COCOMO (Boehm, 1981) estimates effort from the size of the software: **E = a(KLOC)^b** person-months and **D = c(E)^d** months.',
        'একটা অভিজ্ঞতার সূত্র: কোড কত বড় হবে জানলে কতজনের কত মাস লাগবে আন্দাজ হয়। লোক দ্বিগুণ করলেই সময় অর্ধেক হয় না।',
        { tb: [['Mode', 'a', 'b', 'c', 'd'], ['Organic: small team, familiar work', '2.4', '1.05', '2.5', '0.38'], ['Semi-detached: mixed experience', '3.0', '1.12', '2.5', '0.35'], ['Embedded: tight constraints', '3.6', '1.20', '2.5', '0.32']], end: 'E = 2.4 × 32^1.05 ≈ **91 person-months**. D = 2.5 × 91.3^0.38 ≈ **13.9 months**. Average staff = E / D ≈ 6.6, about **7 people**. Productivity = 32000 / 91.3 ≈ 350 lines per person-month.',
          prog: `#include <cmath>
#include <cstdio>
int main() {
    double kloc = 32, e = 2.4 * pow(kloc, 1.05), d = 2.5 * pow(e, 0.38);
    printf("E=%.1f D=%.1f staff=%.1f\\n", e, d, e / d);
}`, out: 'E=91.3 D=13.9 staff=6.6' }),
      W(5, 'Define cohesion and coupling. List their types from best to worst. What does a good design aim for?', 'Cohesion আর coupling কী? সেরা থেকে খারাপ ক্রমে ধরনগুলো লেখো।',
        '**Cohesion** is how closely the parts inside one module belong together. **Coupling** is how strongly modules depend on each other. A good design has **high cohesion and low coupling**, so that a change stays inside one module.',
        'ভালো সংসার: নিজেদের মধ্যে মিল বেশি (cohesion), প্রতিবেশীর ওপর নির্ভরতা কম (coupling)।',
        { tb: [['Rank', 'Cohesion', 'Coupling'], ['Best', 'Functional', 'Data'], ['', 'Sequential', 'Stamp'], ['', 'Communicational', 'Control'], ['', 'Procedural', 'External'], ['', 'Temporal', 'Common'], ['Worst', 'Logical, then coincidental', 'Content']] }),
      W(5, 'What is UML? Name the diagrams you would use to model a library system, with the purpose of each.', 'UML কী? লাইব্রেরি সিস্টেমে কোন diagram কী কাজে লাগবে?',
        'The Unified Modeling Language is a standard graphical notation for specifying and documenting software. Structural diagrams show the parts of a system; behavioural diagrams show what happens.',
        'একই বাড়ির নানা নকশা: ঘরের নকশা, বিদ্যুতের নকশা, পানির নকশা।',
        { tb: [['Diagram', 'Purpose', 'In the library system'], ['Use case', 'Who uses the system, and for what', 'Member borrows a book; Librarian adds a book'], ['Class', 'Classes, attributes and relationships', 'Book, Member, Loan'], ['Sequence', 'Messages in order of time', 'Steps of issuing a book'], ['Activity', 'Workflow with decisions', 'Returning a late book and paying a fine'], ['State', 'States of one object', 'Book: available, borrowed, reserved']] }),
      W(5, 'What is software maintenance? Explain its four types. Why does it cost so much?', 'Software maintenance কী? চার ধরন; খরচ এত বেশি কেন?',
        'Maintenance is the modification of software after delivery. It commonly takes more than half of the total life-cycle cost, because software is used for many years, its environment changes, the original developers leave, and the documentation is often poor.',
        'বাড়ি বানানো একবার, সারানো সারা জীবন।',
        { tb: [['Type', 'Purpose', 'Example'], ['Corrective', 'Fix errors found in use', 'A wrong GPA is calculated'], ['Adaptive', 'Fit a changed environment', 'A new operating system or a new law'], ['Perfective', 'Add or improve features', 'Download the result as a PDF'], ['Preventive', 'Make future changes easier', 'Refactoring and updating documents']] })
    ],
    viva: [
      V('What is software engineering, and how does it differ from programming?', 'It is the systematic, disciplined approach to developing, operating and maintaining software. Programming is one part of it; engineering also covers requirements, design, testing, cost, teamwork and maintenance.', 'রান্না জানা আর রেস্তোরাঁ চালানো এক নয়।'),
      V('What is the difference between verification and validation?', 'Verification asks, "Are we building the product right?" and checks against the specification. Validation asks, "Are we building the right product?" and checks against the real needs of the user.', 'রেসিপি মেনেছি তো? আর, অতিথি কি এটাই খেতে চেয়েছিল?', ['Is a code review verification or validation?', 'Verification, because it checks the work without running it against user needs.']),
      V('What is the difference between an error, a fault and a failure?', 'An error is a human mistake. It puts a fault, or bug, into the software. When the fault is executed, it may cause a failure, that is, wrong behaviour seen by the user.', 'ভুল ভাবা, ভুল লেখা, ভুল ফল।'),
      V('Can testing prove that a program is correct?', 'No. As Dijkstra said, testing can show the presence of bugs, but not their absence. Proof needs formal verification.', 'সব ইনপুট কোনোদিন পরীক্ষা করে শেষ করা যায় না।'),
      V('When would you choose waterfall over agile?', 'When the requirements are fixed and well understood, or a contract or regulation demands full documents at each phase, as in some government or safety-critical projects.', '"Agile সবসময় ভালো" বলো না, বোর্ড **শর্ত** শুনতে চায়।'),
      V("What is Brooks's law?", 'Adding manpower to a late software project makes it later, because new members need training and communication grows: n people have n(n − 1)/2 possible links.', 'নয়জন মা মিলে এক মাসে বাচ্চা আনতে পারে না।'),
      V('What is a design pattern? Name some.', 'A reusable solution to a common design problem. The Gang of Four describe creational patterns (Factory Method, Singleton), structural patterns (Adapter, Decorator) and behavioural patterns (Observer, Strategy).', 'কোড নয়, সমাধানের **ছাঁচ**।', ['Where have you seen Observer?', 'In event handling: many listeners register with a button and are notified when it is clicked.']),
      V('What is refactoring?', 'Improving the internal structure of code without changing its external behaviour. Automated tests make it safe.', 'ঘরের জিনিস গোছানো, নতুন জিনিস কেনা নয়।'),
      V('What is version control, and why should students learn it?', 'It records every change to the files, lets several people work together, and makes it possible to return to an earlier state. Git is the most widely used tool.', 'ক্লাস প্রজেক্টে Git বাধ্যতামূলক করবে, এমন কথা বোর্ডে ভালো শোনায়।'),
      V('What is CI/CD?', 'Continuous integration merges and tests code automatically on every change. Continuous delivery keeps the software ready to release at any time; continuous deployment releases it automatically.', 'প্রতিটি পরিবর্তনের সাথে সাথে পরীক্ষা, মাসের শেষে একসাথে নয়।'),
      V('How do you ensure software quality?', 'By clear requirements, design and code reviews, coding standards, automated tests at each level, measurement such as defect density, and process standards such as CMMI or ISO 9001.', 'পরীক্ষা দিয়ে মান **মাপা** যায়, বানাতে হয় শুরু থেকে।'),
      V('What is a feasibility study?', 'An early check on whether the project is worth doing, covering technical, economic, operational, legal and schedule feasibility.', 'পারব? পোষাবে? মানুষ ব্যবহার করবে? আইনে আটকাবে? সময়ে হবে?')
    ] },

  { id: 'board', icon: '🎤', title: { bn: 'ভাইভা বোর্ড ও ক্লাস ডেমো', en: 'Viva Board & Demo Class' }, advice: true,
    map: ['Introduction', 'Teaching', 'Demo class', 'Research', 'Handling difficult moments'],
    written: [],
    viva: [
      V('Introduce yourself.', 'Keep it to about one minute: your name and degree, your strongest subjects, your thesis or main project in one sentence, any teaching experience, and why you are here. Do not recite the whole CV.', 'শেষ বাক্যে এমন কিছু বলো যা থেকে বোর্ড পরের প্রশ্ন করবে, আর সেটা তোমার **জানা** বিষয়।'),
      V('Why do you want to be a teacher instead of joining the industry?', 'Give a personal, honest reason with evidence, such as tutoring juniors, running a programming club or enjoying research. Do not speak badly of industry jobs.', '"চাকরি নিরাপদ" বা "ছুটি বেশি" বলো না। একটা **সত্যি ঘটনা** বলো।', ['Will you leave if you get a better offer?', 'Answer honestly and calmly. Mention your long-term plan, such as higher study followed by returning to teach.']),
      V('Which courses can you teach, and which is your favourite?', 'Name two or three that you have really prepared, and expect deep questions on them. Know the syllabus, a standard textbook and one good example for each.', 'যে কোর্সের নাম বলবে, পরের দশ মিনিট সেখান থেকেই প্রশ্ন আসবে।', ['Which textbook would you follow?', 'Name a standard one and say why, for example Cormen et al. for algorithms, Silberschatz et al. for databases, or Rosen for discrete mathematics.']),
      V('Teach us a topic for five minutes.', 'Start with a problem, not a definition. Work through one small example on the board, state the idea in one sentence, ask the class a question, and finish with a summary. Write large, and face the audience.', 'তিনটা টপিক আগেই তৈরি রাখো, যেমন binary search, recursion, normalization। ঘড়ি ধরে আয়নার সামনে অনুশীলন করো।'),
      V('How would you handle a weak student and a strong student in the same class?', 'Start with the basics and a concrete example, add an optional harder problem, use pair work, and keep office hours. Short quizzes show who is falling behind early.', 'একজনকে টেনে ধরা নয়, আরেকজনকে ফেলে যাওয়াও নয়।'),
      V('A student asks a question that you cannot answer. What will you do?', 'Say honestly that you are not sure, praise the question, and promise the answer in the next class. Then keep the promise.', 'ভাইভাতেও একই নিয়ম: না জানলে বিনয়ের সাথে বলো "I am not sure, Sir/Madam, but I think…"। বানিয়ে বলা সবচেয়ে ক্ষতিকর।'),
      V('Tell us about your thesis or research.', 'Explain the problem, why it matters, what you did, your main result with one number, and one limitation. Practise a two-minute version that someone outside your area can follow.', 'নিজের thesis-এর সীমাবদ্ধতা নিজে বলতে পারা দুর্বলতা নয়, **পরিপক্বতা**।', ['What would you do next?', 'Give one concrete extension and the data or method it would need.']),
      V('What is outcome-based education?', 'The course is designed backwards from what students should be able to do. Course outcomes are mapped to programme outcomes, and teaching and assessment are aligned with them. In Bangladesh, engineering programmes follow it for accreditation by BAETE.', 'আগে ঠিক করো ছাত্র কোর্স শেষে **কী পারবে**, তারপর ক্লাস আর প্রশ্ন বানাও।', ["What is Bloom's taxonomy?", 'Levels of learning: remember, understand, apply, analyse, evaluate and create. Good question papers include the higher levels.']),
      V('How would you stop plagiarism and the misuse of AI tools in assignments?', 'State the rules clearly, give individual data sets, ask for intermediate steps or Git history, and hold a short viva on the submitted work. Show students the proper way to use such tools.', 'শুধু নিষেধ করলে হয় না, **জমা দেওয়া কাজ নিয়ে দুই মিনিটের প্রশ্ন** সবচেয়ে কার্যকর।')
    ] });
})();
