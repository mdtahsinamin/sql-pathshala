/* 🎓 লেকচারার প্রস্তুতি — অংশ ৩: Networking, Operating System, Automata, ML/AI
   u = প্রার্থীদের স্মৃতি থেকে লেখা তালিকায় যে পরীক্ষায় একই ধরনের প্রশ্ন ছিল (অফিসিয়াল প্রশ্নপত্র নয়; উত্তর ও ভাষা আমাদের নিজের)।
   fig = story.js-এর graph ফরম্যাটে ছবি, svg = সরাসরি আঁকা ছবি। */
(function () {
  'use strict';
  const W = (m, q, b, a, x, o = {}) => ({ m, q, b, a, x, ...o });
  const V = (q, a, x, f, u) => ({ q, a, x, f, u });
  window.LECT = window.LECT || [];

  // ── ছবি ──
  const DFA01 = { w: 520, h: 210, nodes: { s: [42, 120, 'start', 'off'], A: [140, 120, 'A', '', 'oval'], B: [290, 120, 'B', '', 'oval'], C: [440, 120, 'C', 'key', 'final'] },
    edges: [['s', 'A', '', 'arrow'], ['A', 'A', '1', 'arrow'], ['A', 'B', '0', 'arrow'], ['B', 'B', '0', 'arrow'], ['B', 'C', '1', 'arrow bend'], ['C', 'B', '0', 'arrow bend'], ['C', 'A', '1', 'arrow deep']] };
  const NFA01 = { w: 520, h: 150, nodes: { s: [42, 100, 'start', 'off'], A: [140, 100, 'q0', '', 'oval'], B: [290, 100, 'q1', '', 'oval'], C: [440, 100, 'q2', 'key', 'final'] },
    edges: [['s', 'A', '', 'arrow'], ['A', 'A', '0, 1', 'arrow'], ['A', 'B', '0', 'arrow'], ['B', 'C', '1', 'arrow']] };
  const TREES = { w: 640, h: 270, nodes: {
    a: [130, 30, 'E', 'cur'], b: [60, 95, 'E'], c: [130, 95, '+', 'key'], d: [210, 95, 'E'], e: [60, 160, 'id', 'good'], f: [150, 160, 'E'], g: [210, 160, '*', 'key'], h: [270, 160, 'E'], i: [150, 225, 'id', 'good'], j: [270, 225, 'id', 'good'],
    A: [500, 30, 'E', 'cur'], B: [420, 95, 'E'], C: [500, 95, '*', 'key'], D: [580, 95, 'E'], E: [360, 160, 'E'], F: [420, 160, '+', 'key'], G: [480, 160, 'E'], H: [580, 160, 'id', 'good'], I: [360, 225, 'id', 'good'], J: [480, 225, 'id', 'good'] },
    edges: [['a', 'b'], ['a', 'c'], ['a', 'd'], ['b', 'e'], ['d', 'f'], ['d', 'g'], ['d', 'h'], ['f', 'i'], ['h', 'j'], ['A', 'B'], ['A', 'C'], ['A', 'D'], ['B', 'E'], ['B', 'F'], ['B', 'G'], ['D', 'H'], ['E', 'I'], ['G', 'J']] };
  const GAN = { w: 640, h: 190, nodes: { z: [60, 55, 'noise z'], G: [210, 55, 'Generator', 'cur'], f: [360, 55, 'fake data'], r: [360, 140, 'real data'], D: [480, 98, 'Discriminator', 'key'], o: [600, 98, 'real?', 'good'] },
    edges: [['z', 'G', '', 'arrow'], ['G', 'f', '', 'arrow'], ['f', 'D', '', 'arrow'], ['r', 'D', '', 'arrow'], ['D', 'o', '', 'arrow']] };
  const pts = [[20, 98], [38, 70], [58, 62], [78, 38], [98, 42], [118, 24], [138, 34], [158, 30]];
  const panel = (x, name, d) => `<g transform="translate(${x} 10)"><path class="ax" d="M10 5V110H175"/>${pts.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4"/>`).join('')}<path class="fit" d="${d}"/><text x="92" y="132" text-anchor="middle">${name}</text></g>`;
  const FIT = `<svg class="lx-svg" viewBox="0 0 580 150" role="img" aria-label="Three fits of the same points: a straight line that misses the curve, a smooth curve, and a line through every point">${panel(0, 'Underfitting', 'M12 80L172 28')}${panel(195, 'Good fit', 'M14 104C50 50 90 30 172 27')}${panel(390, 'Overfitting', 'M20 98C26 72 30 68 38 70S50 78 58 62S70 34 78 38S90 54 98 42S110 16 118 24S130 48 138 34S150 20 158 30')}</svg>`;

  window.LECT.push(
  { id: 'net', icon: '🌐', title: { bn: 'Computer Networking', en: 'Computer Networking' },
    map: ['OSI and TCP/IP', 'IP addressing, subnetting', 'IPv6', 'Ethernet', 'TCP, UDP', 'Network security'],
    written: [
      W(10, 'For the address 192.168.1.11/26, find the network ID, broadcast address, first and last valid host, next network address, total number of addresses, subnet mask, number of hosts and IP range.', '192.168.1.11/26 থেকে নয়টা জিনিস বের করো।',
        '/26 means that 26 bits are for the network and 32 − 26 = **6 bits** for the host. The block size is 2⁶ = **64**, so the networks start at .0, .64, .128 and .192. Since 11 lies between 0 and 63, the address belongs to the first block.',
        'একটাই কৌশল মনে রাখো: **block size = ২৫৬ − mask-এর শেষ সংখ্যা** (২৫৬ − ১৯২ = ৬৪)। ৬৪-এর নামতা লেখো: ০, ৬৪, ১২৮, ১৯২। ১১ কোন ঘরে পড়ে দেখো, বাকি সব আপনিই বেরোবে।',
        { u: 'Green, ZHSUST, BAU', tb: [['Item', 'Answer', 'How'], ['Subnet mask', '255.255.255.192', '11000000 = 192'], ['Total addresses', '64', '2⁶'], ['Network ID', '192.168.1.0', 'Start of the block'], ['First valid host', '192.168.1.1', 'Network + 1'], ['Last valid host', '192.168.1.62', 'Broadcast − 1'], ['Broadcast address', '192.168.1.63', 'End of the block'], ['Next network address', '192.168.1.64', 'Broadcast + 1'], ['Number of hosts', '62', '2⁶ − 2'], ['IP range', '192.168.1.0 – 192.168.1.63', 'Whole block']], lab: ['subnet', '192.168.1.11/26'] }),
      W(5, 'The network 192.16.0.0 is divided into two equal subnets. How many hosts can each subnet have? Write the two networks.', '192.16.0.0-কে দুই ভাগ করলে প্রতি ভাগে কত host?',
        'No prefix is given, so use the default class. The first octet, 192, is in the range 192–223, so this is **class C** with the mask /24 and 8 host bits. Two subnets need 1 borrowed bit, because 2¹ = 2, so the new prefix is **/25** and 7 host bits remain. Hosts per subnet = 2⁷ − 2 = **126**.',
        'ফাঁদ: 192.16 দেখে অনেকে class B বা private ভাবে। Private হলো 192.**168**। ধরে নেওয়া কথাটা ("classful /24 ধরা হলো") খাতায় লিখে দিও।',
        { u: 'Northern', tb: [['Subnet', 'Network', 'Hosts', 'Broadcast'], ['1', '192.16.0.0/25', '192.16.0.1 – 192.16.0.126', '192.16.0.127'], ['2', '192.16.0.128/25', '192.16.0.129 – 192.16.0.254', '192.16.0.255']], lab: ['subnet', '192.16.0.0/25'] }),
      W(10, 'Draw the OSI reference model and explain the function of each layer. Compare it with the TCP/IP model.', 'OSI মডেলের প্রতিটি স্তরের কাজ লেখো, TCP/IP-র সাথে তুলনা করো।',
        'The OSI model divides communication into seven layers. Each layer serves the one above it and adds its own header; this is called **encapsulation**.',
        'চিঠি পাঠানো ভাবো: লেখা, খাম, ঠিকানা, ডাকগাড়ি, রাস্তা। নিচ থেকে মনে রাখো: **P**lease **D**o **N**ot **T**hrow **S**ausage **P**izza **A**way।',
        { u: 'Northern', tb: [['Layer', 'Main function', 'Data unit', 'Example'], ['7 Application', 'Services for user programs', 'Data', 'HTTP, SMTP, DNS'], ['6 Presentation', 'Format, encryption, compression', 'Data', 'JPEG, character encoding'], ['5 Session', 'Opens, manages and closes sessions', 'Data', 'RPC, NetBIOS'], ['4 Transport', 'End-to-end delivery, flow and error control', 'Segment', 'TCP, UDP'], ['3 Network', 'Logical addressing and routing', 'Packet', 'IP, ICMP, router'], ['2 Data link', 'Framing, MAC address, error detection', 'Frame', 'Ethernet, switch'], ['1 Physical', 'Sends bits as signals', 'Bit', 'Cable, hub']], end: 'The TCP/IP model has four layers: Application (OSI 5–7), Transport, Internet and Network Access (OSI 1–2). OSI is mainly a teaching reference; TCP/IP is what the Internet runs on.' }),
      W(5, 'Differentiate between IPv4 and IPv6.', 'IPv4 আর IPv6-এর পার্থক্য লেখো।',
        'IPv6 was designed mainly because the IPv4 address space is too small.',
        'IPv4 = পুরোনো ১১ সংখ্যার মোবাইল নম্বর ফুরিয়ে আসা। IPv6-এ এত নম্বর যে প্রতিটি ফ্যান-লাইটও নিজের ঠিকানা পায়।',
        { u: 'Northern', tb: [['', 'IPv4', 'IPv6'], ['Address length', '32 bits', '128 bits'], ['Number of addresses', '2³² ≈ 4.3 billion', '2¹²⁸ ≈ 3.4 × 10³⁸'], ['Notation', 'Dotted decimal: 192.168.1.1', 'Hexadecimal: 2001:db8::1'], ['Header', '20–60 bytes, with a checksum', '40 bytes fixed, no checksum'], ['Broadcast', 'Yes', 'No; uses multicast and anycast'], ['Configuration', 'Manual or DHCP', 'Also automatic (SLAAC)'], ['Fragmentation', 'Sender and routers', 'Sender only']] }),
      W(5, 'What are the largest and smallest frame sizes in 100BASE-T Ethernet? Why is there a minimum?', '100BASE-T-তে সবচেয়ে বড় ও ছোট frame কত? ছোটর সীমা কেন?',
        'The largest frame is **1518 bytes** (1500 bytes of data + 18 bytes of header and checksum) and the smallest is **64 bytes** (46 bytes of data + 18). Shorter data is padded. With a VLAN tag the maximum becomes 1522 bytes.',
        'খুব ছোট frame হলে পাঠানো শেষ হয়ে যায়, অথচ দূরে ধাক্কা লেগেছে, সেই খবর তখনো ফেরেনি।',
        { u: 'Northern', end: 'The minimum exists because of **CSMA/CD**: a sender must still be transmitting when news of a collision returns. The slot time is 512 bits = 64 bytes. At 100 Mbps this takes 512 / 10⁸ s = **5.12 µs**.' }),
      W(10, 'Compare TCP and UDP. Explain the three-way handshake.', 'TCP আর UDP-র তুলনা, three-way handshake বোঝাও।',
        'Both are transport-layer protocols. TCP gives a reliable ordered stream; UDP sends independent datagrams with little overhead.',
        'TCP = রেজিস্ট্রি চিঠি, প্রাপ্তি স্বীকার লাগে। UDP = মাইকে ঘোষণা, কে শুনল জানা নেই।',
        { tb: [['', 'TCP', 'UDP'], ['Connection', 'Connection-oriented', 'Connectionless'], ['Reliability', 'Acknowledgement and retransmission', 'None'], ['Order', 'Kept by sequence numbers', 'Not guaranteed'], ['Header', '20–60 bytes', '8 bytes'], ['Flow and congestion control', 'Yes', 'No'], ['Used by', 'HTTP/1.1, email, file transfer', 'DNS queries, live voice and video']], ls: ['SYN: the client sends its initial sequence number x.', 'SYN + ACK: the server acknowledges x + 1 and sends its own number y.', 'ACK: the client acknowledges y + 1, and the connection is open.'] }),
      W(10, 'Distinguish between block and stream ciphers. Explain how a digital signature is generated and verified.', 'Block আর stream cipher; digital signature কীভাবে তৈরি ও যাচাই হয়?',
        'A **block cipher** encrypts fixed-size blocks, for example 128 bits in AES. A **stream cipher** combines the data with a key stream bit by bit or byte by byte, for example ChaCha20; it suits live data of unknown length.',
        'স্বাক্ষর = নিজের **private** চাবি দিয়ে তালা, সবাই আমার **public** চাবি দিয়ে খুলে দেখে এটা আমারই। গোপন রাখার সময় উল্টো: প্রাপকের public চাবি দিয়ে তালা।',
        { u: 'LUSA', ls: ['The sender computes a hash of the message, e.g. with SHA-256.', 'The sender signs the hash with their private key. The result is the signature.', 'The message and the signature are sent together.', 'The receiver hashes the received message again.', 'The receiver checks the signature with the sender\'s public key. If it matches the new hash, the message is authentic and unchanged.'], end: 'A digital signature gives **authentication, integrity and non-repudiation**. It does not by itself hide the message.' }),
      W(5, 'What are sniffing and spoofing? State the goals of network security and one defence against each attack.', 'Sniffing আর spoofing কী? নিরাপত্তার লক্ষ্য ও প্রতিকার লেখো।',
        '**Sniffing** is secretly reading the packets that pass through a network: a passive attack on confidentiality. **Spoofing** is pretending to be another party by forging an address such as an IP address, MAC address or email sender: an active attack.',
        'Sniffing = আড়ি পাতা। Spoofing = ছদ্মবেশ।',
        { u: 'LUSA', tb: [['Goal or attack', 'Defence'], ['Confidentiality, against sniffing', 'Encryption: TLS, VPN, WPA3'], ['Integrity', 'Hashes, digital signatures'], ['Availability, against denial of service', 'Redundancy, filtering, rate limits'], ['Authentication, against spoofing', 'Certificates, packet filtering, SPF and DKIM for email']] })
    ],
    viva: [
      V('What is the difference between a hub, a switch and a router?', 'A hub repeats bits to every port (layer 1). A switch forwards frames by MAC address (layer 2). A router forwards packets between networks by IP address (layer 3).', 'Hub চেঁচায়, switch ঠিক লোককে বলে, router অন্য পাড়ায় নিয়ে যায়।'),
      V('How many addresses are there in a /26 subnet?', 'There are 64 addresses, of which 62 can be given to hosts. One is the network address and one is the broadcast address.', '২^(৩২−২৬) = ৬৪, বাদ ২।', ['And in a /30?', 'Four addresses and two hosts, which suits a link between two routers.'], 'BAU'),
      V('What is the difference between a MAC address and an IP address?', 'A MAC address is a 48-bit hardware address used inside one network. An IP address is a logical address used to route between networks, and it changes when the device moves.', 'MAC = জাতীয় পরিচয়পত্র, IP = বর্তমান ঠিকানা।', ['Which protocol finds the MAC address for an IP address?', 'ARP, the Address Resolution Protocol.']),
      V('What happens when you type a web address into a browser?', 'DNS turns the name into an IP address, a TCP connection and a TLS handshake are made, the browser sends an HTTP request, and the server returns the page, which the browser renders.', 'ফোনবুকে নম্বর, কল, পরিচয় যাচাই, কথা। এই উত্তরে সব স্তর ছুঁয়ে যাওয়া যায়।'),
      V('What are the private IPv4 ranges?', '10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16. They are not routed on the Internet, so NAT translates them into a public address.', 'বাসার ভেতরের ইন্টারকম নম্বর।'),
      V('What is the purpose of DHCP?', 'It automatically gives a device its IP address, subnet mask, gateway and DNS server.', 'হোটেলের রিসেপশন: এলেই রুম নম্বর।', ['What are its four steps?', 'Discover, Offer, Request and Acknowledge.']),
      V('What is the difference between CSMA/CD and CSMA/CA?', 'CSMA/CD detects a collision and retransmits; it was used in half-duplex Ethernet. CSMA/CA tries to avoid collisions and is used in Wi-Fi, where a station cannot easily hear others while sending.', 'ধাক্কা লাগার পর সামলানো, নাকি ধাক্কা এড়ানো।'),
      V('What is the difference between bandwidth and latency?', 'Bandwidth is how much data can be sent per second. Latency is how long one piece takes to arrive.', 'রাস্তা কত চওড়া, আর পথ কত লম্বা।'),
      V('What is a firewall?', 'A device or program that allows or blocks traffic according to rules on addresses, ports, protocols or connection state.', 'গেটের দারোয়ান, হাতে তালিকা।'),
      V('What is the difference between symmetric and asymmetric encryption?', 'Symmetric encryption uses one shared key and is fast, e.g. AES. Asymmetric encryption uses a public and a private key and is slower, e.g. RSA. In practice, the second is used to agree on a key for the first.', 'এক চাবি দুজনের কাছে, নাকি খোলা তালা সবার কাছে আর চাবি শুধু আমার।', ['Which of them does HTTPS use?', 'Both: asymmetric methods for authentication and key exchange, then symmetric encryption for the data.'])
    ] },

  { id: 'os', icon: '🖥️', title: { bn: 'Operating System', en: 'Operating Systems' },
    map: ['Functions, types of OS', 'Process, thread', 'CPU scheduling', 'Deadlock', 'Paging, virtual memory', 'Semaphore'],
    written: [
      W(10, 'Four processes P1–P4 arrive at times 0, 2, 4, 5 and need 7, 4, 1, 4 ms of CPU time. Draw the Gantt chart for non-preemptive SJF and find the average waiting and turnaround time. Compare with FCFS and SRTF.', 'SJF দিয়ে Gantt chart আঁকো, গড় waiting ও turnaround time বের করো; FCFS, SRTF-এর সাথে তুলনা করো।',
        '**Shortest Job First** gives the CPU to the waiting process with the smallest burst. Turnaround time = completion − arrival; waiting time = turnaround − burst. **Gantt chart: P1 (0–7) | P3 (7–8) | P2 (8–12) | P4 (12–16).**',
        'দোকানে যার একটা জিনিস তাকে আগে ছেড়ে দাও, লাইনের মোট অপেক্ষা কমে। কিন্তু বড় বাজার যার, সে আটকে থাকতে পারে (**starvation**)।',
        { u: 'Northern', tb: [['Process', 'Arrival', 'Burst', 'Completion', 'Turnaround', 'Waiting'], ['P1', '0', '7', '7', '7', '0'], ['P2', '2', '4', '12', '10', '6'], ['P3', '4', '1', '8', '4', '3'], ['P4', '5', '4', '16', '11', '7'], ['Average', '', '', '', '8', '4']], end: 'Average waiting time: FCFS 4.75 ms, SJF **4 ms**, SRTF (preemptive SJF) 3 ms. SJF gives the least average waiting time among non-preemptive methods when all the jobs are available together, but the next burst length has to be estimated.', lab: ['sjf', '0 7, 2 4, 4 1, 5 4'],
          prog: `#include <cstdio>
int main() {
    int at[] = {0, 2, 4, 5}, bt[] = {7, 4, 1, 4}, n = 4, t = 0;
    bool done[4] = {};
    double wait = 0, turn = 0;
    for (int k = 0; k < n; k++) {
        int s = -1;
        while (s < 0) {                      // shortest job that has arrived
            for (int i = 0; i < n; i++)
                if (!done[i] && at[i] <= t && (s < 0 || bt[i] < bt[s])) s = i;
            if (s < 0) t++;                  // CPU is idle
        }
        printf("P%d(%d-%d) ", s + 1, t, t + bt[s]);
        t += bt[s];
        done[s] = true;
        turn += t - at[s];
        wait += t - at[s] - bt[s];
    }
    printf("\\nwaiting %.2f turnaround %.2f\\n", wait / n, turn / n);
}`, out: 'P1(0-7) P3(7-8) P2(8-12) P4(12-16)\nwaiting 4.00 turnaround 8.00' }),
      W(5, 'What are the main functions of an operating system? Differentiate between multiprogramming and time-sharing systems.', 'OS-এর প্রধান কাজ; multiprogramming আর time-sharing-এর পার্থক্য।',
        'An operating system manages the hardware and gives programs a convenient environment. Its functions are process, memory, file, device and I/O management, protection and security, and the user interface.',
        'Multiprogramming: রাঁধুনি এক চুলায় ভাত বসিয়ে অন্য কাজ ধরে, যাতে হাত খালি না থাকে। Time-sharing: শিক্ষক প্রত্যেক ছাত্রকে পালা করে এক মিনিট দেন।',
        { u: 'LUSA', tb: [['', 'Multiprogramming', 'Time sharing'], ['Goal', 'Keep the CPU busy', 'Quick response to many users'], ['Switches when', 'A process waits for I/O or ends', 'The time slice ends, or on I/O'], ['User interaction', 'Little or none', 'Interactive'], ['Example', 'Batch systems', 'Unix with many terminals']] }),
      W(5, 'Differentiate between a process and a thread.', 'Process আর thread-এর পার্থক্য লেখো।',
        'A process is a program in execution with its own address space. A thread is the smallest unit of execution inside a process.',
        'Process = আলাদা বাসা। Thread = একই বাসার মানুষ, রান্নাঘর একটাই, কিন্তু যার যার বিছানা (**stack**) আলাদা।',
        { tb: [['', 'Process', 'Thread'], ['Memory', 'Separate address space', 'Shares code, data and heap; own stack and registers'], ['Creation and switching', 'Slower', 'Faster'], ['Communication', 'Inter-process communication', 'Directly through shared memory'], ['If one crashes', 'Others are normally safe', 'The whole process may end']] }),
      W(10, "What is a deadlock? State the four necessary conditions and the ways to handle it. Use the Banker's algorithm to check whether the given state is safe.", 'Deadlock কী? চার শর্ত, সামলানোর উপায়; Banker\'s algorithm দিয়ে safe কিনা দেখো।',
        'A deadlock is a state in which each process in a set waits for a resource held by another process in the set. The four conditions must hold together: **mutual exclusion, hold and wait, no preemption and circular wait**. It is handled by prevention (break one condition), avoidance (Banker\'s algorithm), detection and recovery, or by ignoring it.',
        'সরু রাস্তায় দুই গাড়ি মুখোমুখি, কেউ পেছাবে না। Banker ভাবে: "ধার দিলে সবাই শেষ পর্যন্ত শোধ করতে পারবে তো?"',
        { tb: [['Process', 'Allocation A B C', 'Max A B C', 'Need A B C'], ['P0', '0 1 0', '7 5 3', '7 4 3'], ['P1', '2 0 0', '3 2 2', '1 2 2'], ['P2', '3 0 2', '9 0 2', '6 0 0'], ['P3', '2 1 1', '2 2 2', '0 1 1'], ['P4', '0 0 2', '4 3 3', '4 3 1']], end: 'Available = (3, 3, 2). P1 can finish first and returns its resources, then P3, P4, P0 and P2. The sequence **<P1, P3, P4, P0, P2>** exists, so the state is **safe**.',
          prog: `#include <cstdio>
int main() {
    int alloc[5][3] = {{0,1,0},{2,0,0},{3,0,2},{2,1,1},{0,0,2}};
    int need[5][3]  = {{7,4,3},{1,2,2},{6,0,0},{0,1,1},{4,3,1}};
    int avail[3] = {3, 3, 2}, finished = 0;
    bool done[5] = {};
    for (int pass = 0; pass < 5; pass++)
        for (int p = 0; p < 5; p++) {
            bool can = !done[p];
            for (int r = 0; r < 3; r++) can = can && need[p][r] <= avail[r];
            if (!can) continue;
            for (int r = 0; r < 3; r++) avail[r] += alloc[p][r];
            done[p] = true;
            finished++;
            printf("P%d ", p);
        }
    printf(finished == 5 ? "safe\\n" : "unsafe\\n");
}`, out: 'P1 P3 P4 P0 P2 safe' }),
      W(10, 'Define paging. With a page size of 1 KB, find the physical address of logical address 2500 if page 2 is in frame 5. Which is better, paging or segmentation?', 'Paging কী? Physical address বের করো। Paging ভালো, না segmentation?',
        'Paging divides logical memory into equal **pages** and physical memory into **frames** of the same size. A page table maps each page to a frame, so a process need not be contiguous in memory.',
        'বইয়ের পাতা খুলে আলাদা আলাদা তাকে রাখা, সূচিতে লেখা কোন পাতা কোন তাকে। Offset = পাতার কত নম্বর লাইন, সেটা বদলায় না।',
        { u: 'Northern', ls: ['Page number = ⌊2500 / 1024⌋ = 2.', 'Offset = 2500 mod 1024 = 452.', 'Physical address = 5 × 1024 + 452 = 5572.'], tb: [['', 'Paging', 'Segmentation'], ['Unit', 'Fixed size', 'Variable size, a logical unit such as code or stack'], ['Fragmentation', 'Internal', 'External'], ['Visible to the programmer', 'No', 'Yes'], ['Sharing and protection', 'Harder', 'Natural, by segment']], end: 'For **virtual memory, paging is better**, because equal-sized pages are easy to place and swap and there is no external fragmentation. Segmentation matches the logical structure of a program, so some systems have combined the two.' }),
      W(10, 'What is virtual memory? For the reference string 7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1 and three frames, find the page faults with FIFO, LRU and Optimal. What is thrashing?', 'Virtual memory কী? FIFO, LRU, Optimal-এ page fault কত? Thrashing কী?',
        '**Virtual memory** lets a process run when only part of it is in main memory; the rest stays on disk. Reaching a page that is not in memory causes a **page fault**, and the OS loads the page, replacing another if no frame is free. **Faults: FIFO 15, LRU 12, Optimal 9.**',
        'ছোট টেবিলে তিনটা বই। FIFO সরায় সবচেয়ে আগে আনা বই, LRU সরায় অনেকক্ষণ না-ছোঁয়া বই, Optimal সরায় যেটা সবচেয়ে দেরিতে লাগবে (ভবিষ্যৎ জানা লাগে, তাই শুধু তুলনার জন্য)।',
        { u: 'BAU', end: '**Thrashing** is when a system spends more time swapping pages than running processes, because the processes do not have enough frames. The remedies are to reduce the number of active processes, use the working-set model, or add memory.',
          prog: `#include <cstdio>
#include <vector>
using namespace std;
int faults(const vector<int> &ref, int frames, char method) {
    vector<int> mem, key;                     // key: load time, or last use
    int count = 0, n = ref.size();
    for (int t = 0; t < n; t++) {
        int at = -1, f = mem.size();
        for (int i = 0; i < f; i++) if (mem[i] == ref[t]) at = i;
        if (at >= 0) { if (method == 'L') key[at] = t; continue; }
        count++;
        if (f < frames) { mem.push_back(ref[t]); key.push_back(t); continue; }
        int victim = 0;
        if (method == 'O') {                  // farthest next use
            int far = -1;
            for (int i = 0; i < f; i++) {
                int next = t + 1;
                while (next < n && ref[next] != mem[i]) next++;
                if (next > far) { far = next; victim = i; }
            }
        } else
            for (int i = 1; i < f; i++) if (key[i] < key[victim]) victim = i;
        mem[victim] = ref[t];
        key[victim] = t;
    }
    return count;
}
int main() {
    vector<int> r = {7,0,1,2,0,3,0,4,2,3,0,3,2,1,2,0,1,7,0,1};
    printf("FIFO %d LRU %d OPT %d\\n", faults(r, 3, 'F'), faults(r, 3, 'L'), faults(r, 3, 'O'));
}`, out: 'FIFO 15 LRU 12 OPT 9' }),
      W(10, 'What is a semaphore? Solve the producer–consumer problem with semaphores.', 'Semaphore কী? Producer–consumer সমস্যা সমাধান করো।',
        'A semaphore is an integer variable that is changed only by two atomic operations: **wait (P)** decreases it, and blocks if no unit is available; **signal (V)** increases it and wakes a waiting process. It is used for mutual exclusion and for ordering events.',
        'পার্কিং-এর গেটে বোর্ড: "খালি জায়গা ৩"। ঢুকলে কমে, বেরোলে বাড়ে, শূন্য হলে অপেক্ষা।',
        { u: 'BAU', tb: [['Semaphore', 'Initial value', 'Meaning'], ['mutex', '1', 'Only one process uses the buffer'], ['empty', 'N', 'Number of free slots'], ['full', '0', 'Number of filled slots']], ls: ['Producer: wait(empty); wait(mutex); add the item; signal(mutex); signal(full).', 'Consumer: wait(full); wait(mutex); remove the item; signal(mutex); signal(empty).'], end: 'The order matters. If the producer calls wait(mutex) before wait(empty) while the buffer is full, it holds the mutex and sleeps; the consumer then cannot enter, and the two are **deadlocked**.' })
    ],
    viva: [
      V('What is the purpose of a semaphore?', 'To control access to shared resources by concurrent processes, giving mutual exclusion and synchronisation.', 'ভাগাভাগির জিনিসে শৃঙ্খলা।', ['How is a mutex different?', 'A mutex is a lock with an owner: the thread that locks it must unlock it. A semaphore is a counter, and any process may signal it.'], 'BAU'),
      V('What is thrashing?', 'A condition in which the system is busy swapping pages and does little useful work, because processes have too few frames. CPU utilisation falls sharply.', 'টেবিল এত ছোট যে বই আনা-নেওয়াতেই সময় শেষ, পড়া আর হয় না।', ['How do you stop it?', 'Reduce the degree of multiprogramming, or give each process enough frames for its working set.'], 'BAU'),
      V('What is a context switch?', 'Saving the state of the running process in its process control block and loading the state of another. It is pure overhead.', 'বই বন্ধ করে পাতায় চিহ্ন রাখা, তারপর অন্য বই খোলা।'),
      V('What is the difference between preemptive and non-preemptive scheduling?', 'In preemptive scheduling the OS can take the CPU away, for example when a time slice ends. In non-preemptive scheduling a process keeps it until it ends or waits.', 'কথার মাঝে থামানো যায়, নাকি যায় না।'),
      V('How does the time quantum affect round robin?', 'If it is too large, round robin becomes FCFS. If it is too small, context switches waste the CPU.', 'খুব লম্বা পালা মানে লাইন, খুব ছোট পালা মানে শুধু চেয়ার বদল।'),
      V("What is Belady's anomaly?", 'In FIFO page replacement, adding frames can increase the number of page faults. LRU and Optimal do not suffer from it.', 'টেবিল বড় করলাম, তবু বেশিবার উঠতে হলো!'),
      V('What is the difference between internal and external fragmentation?', 'Internal: unused space inside an allocated block, as in paging. External: free memory is enough in total but split into small pieces, as in segmentation.', 'বড় বাক্সে ছোট জিনিস, আর ছড়ানো ছোট ছোট ফাঁকা জায়গা।'),
      V('What is DMA?', 'Direct memory access lets a device controller move blocks of data to or from memory without the CPU handling each word. The CPU is interrupted only when the transfer is complete.', 'বস নিজে বস্তা টানেন না, কুলি শেষ করে খবর দেয়।'),
      V('What is a system call?', 'The controlled way for a user program to ask the kernel for a service, such as opening a file or creating a process. The CPU switches from user mode to kernel mode.', 'ব্যাংকের কাউন্টার: ভল্টে নিজে ঢোকা যায় না।'),
      V('What is starvation, and how is it solved?', 'A process waits indefinitely because others are always preferred. Aging solves it by gradually raising the priority of waiting processes.', 'যত অপেক্ষা, তত অগ্রাধিকার।', ['How is it different from deadlock?', 'In deadlock none of the processes involved can proceed. In starvation the others do proceed; only the unlucky one waits.'])
    ] },

  { id: 'toc', icon: '🔣', title: { bn: 'Theory of Automata', en: 'Theory of Automata' },
    map: ['DFA, NFA', 'NFA to DFA', 'Regular expression', 'Grammar, parse tree', 'Ambiguity', 'Chomsky hierarchy'],
    written: [
      W(5, 'Define a DFA formally. Design a DFA that accepts all binary strings ending in 01.', 'DFA-র সংজ্ঞা দাও; 01 দিয়ে শেষ হয় এমন string-এর DFA বানাও।',
        'A DFA is a 5-tuple **(Q, Σ, δ, q₀, F)**: a finite set of states, an alphabet, a transition function δ: Q × Σ → Q, a start state and a set of final states. Here A is the start state and C is the only final state.',
        'প্রতিটি ঘর একটা স্মৃতি: A = কাজের কিছু পাইনি, B = শেষে 0 পেয়েছি, C = শেষে 01 পেয়েছি। এভাবে "কী মনে রাখতে হবে" ভাবলেই DFA আঁকা যায়।',
        { u: 'Hamdard', tb: [['State', 'Meaning', '0', '1'], ['→ A', 'No useful ending yet', 'B', 'A'], ['B', 'Ends in 0', 'B', 'C'], ['* C', 'Ends in 01', 'B', 'A']], fig: DFA01, end: 'Trace 1101: A → A → A → B → C, accepted. Trace 010: A → B → C → B, rejected.' }),
      W(10, 'Convert the given NFA, which accepts binary strings ending in 01, to an equivalent DFA by the subset construction. How do you convert a DFA to an NFA?', 'Subset construction দিয়ে NFA থেকে DFA বানাও। DFA থেকে NFA কীভাবে?',
        'In the NFA, δ(q0, 0) = {q0, q1}, δ(q0, 1) = {q0} and δ(q1, 1) = {q2}. Each DFA state is a **set** of NFA states. Start from {q0} and add every new set that appears.',
        'NFA একসাথে কয়েক জায়গায় থাকতে পারে। DFA সেই "কোথায় কোথায় থাকতে পারি" দলটাকেই একটা ঘর বানিয়ে ফেলে।',
        { fig: NFA01, tb: [['DFA state', '0', '1'], ['→ {q0}', '{q0, q1}', '{q0}'], ['{q0, q1}', '{q0, q1}', '{q0, q2}'], ['* {q0, q2}', '{q0, q1}', '{q0}']], end: 'A set is final if it contains a final state of the NFA, so {q0, q2} is final. Renaming the three sets A, B and C gives exactly the DFA for "ends in 01". An NFA with n states may need up to 2ⁿ DFA states. **DFA to NFA** needs no work: every DFA is already an NFA in which each move has exactly one choice.' }),
      W(10, 'Construct an NFA for the regular expression a(b*c) + a(b|c*) and draw its transition table. Then find the equivalent DFA.', 'a(b*c) + a(b|c*)-এর NFA ও transition table বানাও, তারপর DFA।',
        'The first part accepts a, then any number of b\'s, then c. The second part accepts a followed by one b, or by any number of c\'s (including none). Final states are marked with *.',
        'দুটো আলাদা রাস্তা বানাও, শুরু একই। `a` পড়েই দুই রাস্তায় একসাথে পা রাখা যায়, সেটাই NFA-র সুবিধা।',
        { u: 'Northern', tb: [['NFA state', 'a', 'b', 'c'], ['→ q0', '{q1, q3}', '∅', '∅'], ['q1', '∅', '{q1}', '{q2}'], ['* q2', '∅', '∅', '∅'], ['* q3', '∅', '{q4}', '{q5}'], ['* q4', '∅', '∅', '∅'], ['* q5', '∅', '∅', '{q5}']],
          fig: { w: 560, h: 250, nodes: { s: [42, 125, 'start', 'off'], q0: [130, 125, 'q0', '', 'oval'], q1: [270, 60, 'q1', '', 'oval'], q2: [430, 60, 'q2', 'key', 'final'], q3: [270, 190, 'q3', 'key', 'final'], q4: [430, 140, 'q4', 'key', 'final'], q5: [430, 215, 'q5', 'key', 'final'] }, edges: [['s', 'q0', '', 'arrow'], ['q0', 'q1', 'a', 'arrow'], ['q1', 'q1', 'b', 'arrow'], ['q1', 'q2', 'c', 'arrow'], ['q0', 'q3', 'a', 'arrow'], ['q3', 'q4', 'b', 'arrow'], ['q3', 'q5', 'c', 'arrow'], ['q5', 'q5', 'c', 'arrow right']] },
          end: 'DFA by subset construction: S0 = {q0}; S1* = {q1, q3} on a; from S1, b gives S2* = {q1, q4} and c gives S3* = {q2, q5}; from S2, b gives S4 = {q1} and c gives S5* = {q2}; from S3, c gives S6* = {q5}; from S4, b gives S4 and c gives S5; from S6, c gives S6. All other moves go to a dead state. Accepted examples: a, ab, ac, abbc, acc. Rejected: abb, abcc.' }),
      W(10, 'For the grammar E → E + E | E * E | id, generate parse trees for id + id * id. Is the grammar ambiguous? Rewrite it without ambiguity.', 'id + id * id-এর parse tree আঁকো। Grammar কি ambiguous? ঠিক করো।',
        'A parse tree shows how the start symbol derives a string. A grammar is **ambiguous** if some string has two different parse trees (equivalently, two leftmost derivations). Here id + id * id has two trees, so the grammar **is ambiguous**.',
        '"পুরোনো বই আর খাতা": পুরোনো কি শুধু বই, না দুটোই? এক বাক্যের দুই মানে, সেটাই ambiguity। দেখাতে **একটা** string-এর দুটো গাছই যথেষ্ট।',
        { u: 'Northern, ZHSUST', fig: TREES, ls: ['Left tree: the multiplication is done first, id + (id * id). This is the usual meaning.', 'Right tree: the addition is done first, (id + id) * id.'], end: 'Unambiguous grammar: `E → E + T | T`, `T → T * F | F`, `F → ( E ) | id`. It puts * lower in the tree, giving it higher precedence, and left recursion makes both operators left-associative. There is no general algorithm that decides whether any given grammar is ambiguous.' }),
      W(5, 'Write regular expressions over {0, 1} for: (i) strings ending in 01 (ii) strings containing 101 (iii) strings with an even number of 0s (iv) strings of even length (v) strings with no two consecutive 0s.', 'পাঁচটি ভাষার regular expression লেখো।',
        'Here + means "or" and * means zero or more repetitions.',
        'আগে মুখে বলো ভাষাটা কেমন দেখতে: "যা খুশি, তারপর 01"। তারপর হুবহু লিখে ফেলো: (0+1)*01।',
        { tb: [['Language', 'Regular expression'], ['(i) Ends in 01', '(0+1)*01'], ['(ii) Contains 101', '(0+1)*101(0+1)*'], ['(iii) Even number of 0s', '(1 + 01*0)*'], ['(iv) Even length', '((0+1)(0+1))*'], ['(v) No two consecutive 0s', '(1 + 01)*(0 + ε)']] }),
      W(5, 'Explain the Chomsky hierarchy with the machine for each class.', 'Chomsky hierarchy ও প্রতিটির মেশিন লেখো।',
        'Chomsky classified grammars by the form of their rules. Each class properly contains the next.',
        'যত বেশি স্মৃতি, তত বেশি ক্ষমতা: স্মৃতি নেই, একটা থালার গাদা, তারপর পুরো খাতা।',
        { tb: [['Type', 'Language', 'Machine', 'Example'], ['0', 'Recursively enumerable', 'Turing machine', 'Any language a program can recognise'], ['1', 'Context-sensitive', 'Linear bounded automaton', 'aⁿbⁿcⁿ'], ['2', 'Context-free', 'Pushdown automaton', 'aⁿbⁿ, balanced brackets'], ['3', 'Regular', 'Finite automaton', 'Strings ending in 01']] }),
      W(10, 'State the pumping lemma for regular languages and use it to prove that L = {0ⁿ1ⁿ : n ≥ 0} is not regular.', 'Pumping lemma দিয়ে প্রমাণ করো 0ⁿ1ⁿ regular নয়।',
        'If L is regular, there is a number p such that every string s in L with |s| ≥ p can be written s = xyz, where |xy| ≤ p, |y| ≥ 1, and xyⁱz is in L for every i ≥ 0.',
        'ঘর সীমিত, string লম্বা, তাই কোনো ঘরে দুবার আসতেই হবে। সেই চক্রটা ঘুরিয়ে শুধু 0 বাড়ালে আর 0 ও 1 সমান থাকে না।',
        { ls: ['Suppose L is regular, with pumping length p.', 'Take s = 0ᵖ1ᵖ, which is in L and has length 2p ≥ p.', 'Since |xy| ≤ p, the part y contains only 0s; say y = 0ᵏ with k ≥ 1.', 'Then xy²z = 0ᵖ⁺ᵏ1ᵖ has more 0s than 1s, so it is not in L.', 'This contradicts the lemma. Hence L is not regular. ∎'], end: 'The lemma can only show that a language is **not** regular. Satisfying it does not prove that a language is regular.' })
    ],
    viva: [
      V('What is the difference between a DFA and an NFA?', 'A DFA has exactly one move for each state and symbol. An NFA may have none, one or several, and may also move on ε. Both accept exactly the regular languages.', 'একজনের সামনে একটাই রাস্তা, অন্যজনের সামনে মোড়।', ['Then why use an NFA?', 'It is often smaller and easier to design, and it can be converted to a DFA automatically.']),
      V('How do you show that a grammar is ambiguous?', 'Find one string with two different parse trees, or two different leftmost derivations.', 'সব string লাগবে না, একটাই যথেষ্ট।', ['How do you remove ambiguity from expressions?', 'Introduce a separate non-terminal for each level of precedence, such as E, T and F.']),
      V('Can a finite automaton check balanced brackets?', 'No. It has only finitely many states, so it cannot count an unlimited depth. A pushdown automaton can, because it has a stack.', 'আঙুল দশটা, গুনতে হবে যেকোনো সংখ্যা।'),
      V('What is the difference between Mealy and Moore machines?', 'In a Moore machine the output depends only on the state. In a Mealy machine it depends on the state and the input, so it often needs fewer states.', 'Moore ঘরে লেখা, Mealy রাস্তায় লেখা।'),
      V('What is a Turing machine?', 'A model with a finite control and an infinite tape that it can read, write and move along. By the Church–Turing thesis, it can compute whatever any algorithm can.', 'অসীম খাতা, একটা পেন্সিল, আর নিয়মের তালিকা।'),
      V('Where is automata theory used in practice?', 'In lexical analysis in compilers, text search with regular expressions, protocol design, digital circuits and game logic.', 'প্রতিবার Ctrl+F-এ pattern খুঁজলে একটা automaton চলে।'),
      V('What are the phases of a compiler?', 'Lexical analysis, syntax analysis, semantic analysis, intermediate code generation, optimisation and code generation, with a symbol table and error handling used throughout.', 'শব্দ, ব্যাকরণ, অর্থ, খসড়া, ঘষামাজা, চূড়ান্ত।', ['Which phase builds the parse tree?', 'Syntax analysis, using a context-free grammar.']),
      V('Are regular languages closed under complement?', 'Yes. Take a complete DFA and swap final and non-final states. They are also closed under union, intersection, concatenation and star.', 'পাশ আর ফেল ঘর উল্টে দাও।', ['Does the swap work on an NFA?', 'No. An NFA accepts if any path accepts, so it must first be converted to a DFA.'])
    ] },

  { id: 'ai', icon: '🤖', title: { bn: 'Machine Learning ও AI', en: 'Machine Learning & AI' },
    map: ['Types of learning', 'Underfitting, overfitting', 'Regression, gradient descent', 'GAN', 'Heuristic search', 'Reasoning, FOPL'],
    written: [
      W(10, 'What are underfitting, overfitting and a good fit? Explain their causes and the techniques to reduce them, with a figure.', 'Underfitting, overfitting, good fit: কারণ ও কমানোর উপায়, ছবিসহ।',
        'A model **underfits** when it is too simple to learn the pattern: the error is high on both training and test data (high bias). It **overfits** when it also learns the noise: training error is low but test error is high (high variance). A **good fit** has low error on both.',
        'Underfit = পড়েইনি। Overfit = আগের বছরের প্রশ্ন **মুখস্থ** করেছে, নতুন প্রশ্নে ফেল। Good fit = বুঝে পড়েছে।',
        { u: 'Green', svg: FIT, tb: [['', 'Underfitting', 'Overfitting'], ['Causes', 'Model too simple; too few features; too little training; too much regularisation', 'Model too complex; too little data; noisy data; training for too long'], ['Training error', 'High', 'Low'], ['Test error', 'High', 'High'], ['How to reduce', 'More complex model; better features; train longer; less regularisation', 'More data or augmentation; regularisation (L1, L2); dropout; early stopping; simpler model; feature selection']], end: 'Cross-validation helps to detect overfitting: compare the training error with the validation error.' }),
      W(5, 'Differentiate between supervised, unsupervised and reinforcement learning with examples.', 'Supervised, unsupervised, reinforcement learning-এর পার্থক্য।',
        'They differ in the kind of feedback the learner receives.',
        'Supervised = উত্তরসহ অনুশীলনী। Unsupervised = উত্তর ছাড়াই মিল খুঁজে দল বানানো। Reinforcement = কুকুরকে শেখানো: ঠিক করলে বিস্কুট।',
        { u: 'Northern, LUSA', tb: [['', 'Supervised', 'Unsupervised', 'Reinforcement'], ['Data', 'Labelled', 'Unlabelled', 'No fixed data set; an agent acts in an environment'], ['Feedback', 'Correct answer', 'None', 'Reward or penalty, often delayed'], ['Goal', 'Predict a label or a value', 'Find structure', 'Learn a policy with the greatest total reward'], ['Algorithms', 'Linear regression, decision tree, SVM', 'K-means, PCA', 'Q-learning, policy gradient'], ['Example', 'Crop yield prediction', 'Grouping customers', 'Robot walking, game playing']] }),
      W(10, 'Explain linear regression and gradient descent. For the points (1, 3), (2, 5), (3, 7), perform one step from w = 0, b = 0 with learning rate 0.1.', 'Linear regression ও gradient descent বোঝাও; এক ধাপ হিসাব করো।',
        'Linear regression fits **ŷ = wx + b** by minimising the mean squared error J = (1/n) Σ(y − ŷ)². **Gradient descent** moves the parameters a small step against the gradient: w := w − α ∂J/∂w, and similarly for b.',
        'কুয়াশায় পাহাড় থেকে নামা: পায়ের নিচে যেদিকে ঢাল, সেদিকে ছোট পা। পা বেশি বড় (α বেশি) হলে উপত্যকা টপকে যাবে, খুব ছোট হলে নামতে রাত হবে।',
        { u: 'ZHSUST', ls: ['The gradients are ∂J/∂w = −(2/n) Σ x(y − ŷ) and ∂J/∂b = −(2/n) Σ (y − ŷ).', 'At w = 0, b = 0 all ŷ = 0, so ∂J/∂w = −(2/3)(3 + 10 + 21) = −22.67 and ∂J/∂b = −(2/3)(15) = −10.', 'New values: w = 0 + 0.1 × 22.67 = 2.267 and b = 0 + 0.1 × 10 = 1.0.'], end: 'After many steps the values reach w = 2 and b = 1, the exact line y = 2x + 1. Batch gradient descent uses all the data in each step, stochastic uses one example, and mini-batch uses a small group.',
          prog: `#include <cstdio>
int main() {
    double x[] = {1, 2, 3}, y[] = {3, 5, 7}, w = 0, b = 0, rate = 0.1;
    for (int step = 1; step <= 2000; step++) {
        double gw = 0, gb = 0;
        for (int i = 0; i < 3; i++) {
            double err = y[i] - (w * x[i] + b);
            gw += -2.0 / 3 * x[i] * err;
            gb += -2.0 / 3 * err;
        }
        w -= rate * gw;
        b -= rate * gb;
        if (step == 1 || step == 2000) printf("step %d: w=%.3f b=%.3f\\n", step, w, b);
    }
}`, out: 'step 1: w=2.267 b=1.000\nstep 2000: w=2.000 b=1.000' }),
      W(10, 'What is a GAN? Describe the steps of training it. State its problems and applications.', 'GAN কী? Training-এর ধাপগুলো লেখো।',
        'A **Generative Adversarial Network** (Goodfellow et al., 2014) has two neural networks that compete. The **generator** turns random noise into fake data; the **discriminator** tries to tell real data from fake.',
        'জালনোট বানানো চোর আর পুলিশের খেলা: পুলিশ যত চালাক হয়, চোরকেও তত নিখুঁত হতে হয়।',
        { u: 'Northern', fig: GAN, ls: ['Take a batch of real samples from the training data.', 'Give random noise z to the generator to produce fake samples G(z).', 'Train the discriminator: real samples should score 1 and fake ones 0. The generator is fixed.', 'Train the generator: produce new fakes and update it so that the discriminator scores them as real. The discriminator is fixed.', 'Repeat, alternating the two, until the discriminator does no better than guessing, D(x) ≈ 0.5.'], end: 'Objective: min over G, max over D of E[log D(x)] + E[log(1 − D(G(z)))]. **Problems:** mode collapse (little variety), unstable training and vanishing gradients. **Applications:** image synthesis, super-resolution, and data augmentation when samples are few.' }),
      W(5, 'Differentiate between AI, machine learning and deep learning. How does human intelligence differ from machine intelligence?', 'AI, ML, DL-এর পার্থক্য; মানুষ আর মেশিনের বুদ্ধির পার্থক্য।',
        '**AI** is the broad field of making machines do tasks that need intelligence. **ML** is the part of AI in which the system learns from data instead of following fixed rules. **Deep learning** is the part of ML that uses neural networks with many layers. So DL ⊂ ML ⊂ AI.',
        'তিনটা বাটি একটার ভেতরে আরেকটা। দাবা খেলার পুরোনো নিয়ম-লেখা প্রোগ্রাম AI, কিন্তু ML নয়।',
        { u: 'ZHSUST, Hamdard', tb: [['', 'Human intelligence', 'Machine intelligence'], ['Learning', 'From a few examples and experience', 'Usually needs large data'], ['Speed and repetition', 'Slow, gets tired', 'Fast and consistent'], ['Generalisation', 'Transfers easily to new situations', 'Weak outside its training data'], ['Common sense, emotion', 'Present', 'Absent or only imitated'], ['Explanation', 'Can give reasons', 'Often a black box']] }),
      W(10, 'Differentiate between uninformed and informed (heuristic) search. Apply A* to the given graph from S to G.', 'Uninformed আর informed (heuristic) search; A* চালাও।',
        '**Uninformed** search knows only the problem definition. **Informed** search uses a heuristic h(n), an estimate of the cost from n to the goal, so "heuristic search" and "informed search" mean the same thing. A* expands the node with the least **f(n) = g(n) + h(n)**, where g is the cost so far. Edges: SA = 1, SB = 4, AB = 2, AC = 5, BC = 2, CG = 3; h: S = 7, A = 6, B = 4, C = 2, G = 0.',
        'অচেনা শহরে সব গলি ঘোরা = uninformed। দূরে মিনার দেখে সেদিকে হাঁটা = heuristic।',
        { u: 'Northern', tb: [['Expand', 'g', 'f = g + h', 'Open list after expanding'], ['S', '0', '7', 'A (7), B (8)'], ['A', '1', '7', 'B (3 + 4 = 7), C (6 + 2 = 8)'], ['B', '3', '7', 'C (5 + 2 = 7)'], ['C', '5', '7', 'G (8 + 0 = 8)'], ['G', '8', '8', 'Goal reached']], fig: { w: 520, h: 190, nodes: { S: [50, 95, 'S h=7', 'good'], A: [180, 40, 'A h=6', 'good'], B: [180, 150, 'B h=4', 'good'], C: [340, 95, 'C h=2', 'good'], G: [470, 95, 'G h=0', 'key'] }, edges: [['S', 'A', '1', 'good'], ['S', 'B', '4'], ['A', 'B', '2', 'good'], ['A', 'C', '5'], ['B', 'C', '2', 'good'], ['C', 'G', '3', 'good']] },
          end: 'The best path is **S → A → B → C → G with cost 8**. A* is optimal in tree search when h is **admissible**, i.e. it never overestimates. Uninformed examples: BFS, DFS, uniform-cost and iterative deepening. Informed examples: greedy best-first search, A*, hill climbing.' }),
      W(5, 'Differentiate between inductive and deductive reasoning with examples.', 'Inductive আর deductive reasoning-এর পার্থক্য, উদাহরণসহ।',
        '**Deductive** reasoning goes from general rules to a specific conclusion. **Inductive** reasoning goes from specific observations to a general rule.',
        'Deductive = সূত্র থেকে অঙ্ক। Inductive = অনেক অঙ্ক দেখে সূত্র আন্দাজ। ML মূলত inductive।',
        { u: 'Hamdard', tb: [['', 'Deductive', 'Inductive'], ['Direction', 'General → specific', 'Specific → general'], ['Conclusion', 'Certain, if the premises are true', 'Probable, and may be wrong'], ['Example', 'All mammals have lungs; a whale is a mammal; so a whale has lungs', 'The 100 crows I saw were black; so all crows are black'], ['In computing', 'Expert systems, theorem provers', 'Machine learning']], end: 'Note that **mathematical induction**, despite its name, is a deductive method, because its conclusion is certain.' }),
      W(5, 'What is first-order predicate logic (FOPL)? Represent in it: "Every student who studies passes", "Rahim is a student", "Rahim studies". What can be inferred?', 'FOPL কী? বাক্যগুলো লেখো; কী সিদ্ধান্ত পাওয়া যায়?',
        'FOPL extends propositional logic with **objects, predicates, functions and quantifiers** (∀, ∃), so it can speak about members of a set rather than only about whole statements.',
        'Propositional logic শুধু পুরো বাক্য চেনে। FOPL বাক্যের ভেতরের মানুষগুলোকেও চেনে।',
        { u: 'LUSA', ls: ['∀x (Student(x) ∧ Studies(x) → Passes(x))', 'Student(Rahim)', 'Studies(Rahim)', 'Substituting x = Rahim and applying modus ponens gives Passes(Rahim).'], end: 'A common mistake: use → with ∀ and ∧ with ∃. "Some student failed" is ∃x (Student(x) ∧ ¬Passes(x)).' }),
      W(5, 'A classifier gives TP = 40, FP = 10, FN = 20 and TN = 30. Find the accuracy, precision, recall and F1 score. When is accuracy misleading?', 'Accuracy, precision, recall, F1 বের করো। Accuracy কখন ধোঁকা দেয়?',
        'Accuracy = (40 + 30) / 100 = **0.70**. Precision = TP / (TP + FP) = 40 / 50 = **0.80**. Recall = TP / (TP + FN) = 40 / 60 = **0.667**. F1 = 2PR / (P + R) = **0.727**.',
        'Precision: যাদের ধরলাম তাদের কতজন সত্যি? Recall: যাদের ধরার কথা তাদের কতজনকে ধরলাম?',
        { end: 'Accuracy misleads on imbalanced data. If 1% of the plants are diseased, a model that always says "healthy" is 99% accurate and useless. In disease detection, recall usually matters more.',
          prog: `#include <cstdio>
int main() {
    double tp = 40, fp = 10, fn = 20, tn = 30;
    double p = tp / (tp + fp), r = tp / (tp + fn);
    printf("%.3f %.3f %.3f %.3f\\n", (tp + tn) / (tp + fp + fn + tn), p, r, 2 * p * r / (p + r));
}`, out: '0.700 0.800 0.667 0.727' }),
      W(5, 'Give a real-world example that combines image processing and AI. Describe the steps.', 'Image processing আর AI একসাথে লাগে এমন বাস্তব উদাহরণ দাও, ধাপসহ।',
        '**Example: detecting rice leaf disease from a phone photograph.** The farmer takes a picture of a leaf and the system names the disease.',
        'কৃষি বা বিজ্ঞান-প্রযুক্তি বিশ্ববিদ্যালয়ে কৃষির উদাহরণ দেওয়া বুদ্ধিমানের কাজ। নিজের thesis মিললে সেটাই বলো।',
        { u: 'Northern', ls: ['Acquisition: capture the leaf image.', 'Pre-processing: resize, remove noise and correct the lighting.', 'Segmentation: separate the leaf and the spots from the background.', 'Feature extraction and classification: a convolutional neural network, often pre-trained on a large image set and fine-tuned on leaf images.', 'Evaluation with precision and recall for each disease on photographs from different fields.', 'Output: the disease name with a confidence value, and advice to consult an agriculture officer.'], end: 'Challenges: few labelled images, different lighting, and diseases that look alike. Data augmentation and transfer learning help.' })
    ],
    viva: [
      V('What is the bias–variance trade-off?', 'A simple model has high bias and underfits; a very complex model has high variance and overfits. We look for the complexity that minimises the total error on unseen data.', 'সবসময় একই জায়গায় ভুল তীর, নাকি ছড়ানো-ছিটানো তীর।'),
      V('What happens if the learning rate is too high or too low?', 'Too high: the loss jumps about or diverges. Too low: training is very slow and may stay in a poor region.', 'বড় লাফ বনাম পিঁপড়ার পা।'),
      V('What is the difference between classification and regression?', 'Classification predicts a category, e.g. diseased or healthy. Regression predicts a number, e.g. yield in tonnes.', 'পাশ-ফেল, নাকি কত নম্বর।', ['Is logistic regression a regression?', 'Despite its name it is used for classification; it predicts the probability of a class.']),
      V('What is cross-validation?', 'In k-fold cross-validation the data is split into k parts; each part is used once for validation and the rest for training. The average score is more reliable than a single split.', 'পালা করে প্রত্যেকে পরীক্ষক।'),
      V('Why do neural networks need activation functions?', 'They add non-linearity. Without them, any number of layers is equivalent to one linear layer.', 'সোজা দাগের ওপর সোজা দাগ দিলে সোজাই থাকে।', ['Why is ReLU popular?', 'It is cheap to compute and reduces the vanishing-gradient problem for positive inputs.']),
      V('Why are CNNs used for images?', 'They share small filters across the image, so they find local patterns anywhere with far fewer parameters than a fully connected network.', 'একই আতশকাচ পুরো ছবির ওপর ঘোরানো।'),
      V('What is reinforcement learning?', 'An agent learns by acting in an environment and receiving rewards or penalties, aiming to maximise the total reward over time.', 'ভুল করে, শাস্তি-পুরস্কার পেয়ে শেখা।', ['What is the exploration–exploitation dilemma?', 'Whether to try new actions to learn more, or to use the best action known so far.'], 'LUSA'),
      V('What is the Turing test?', 'Proposed by Alan Turing in 1950: if a human judge, communicating by text, cannot reliably tell a machine from a human, the machine is said to show intelligent behaviour.', 'পর্দার আড়ালে কে, মানুষ না মেশিন?'),
      V('What is transfer learning?', 'Using a model trained on one task as the starting point for another. It helps when the new data set is small.', 'সাইকেল জানলে মোটরসাইকেল তাড়াতাড়ি শেখা যায়।'),
      V('What is the difference between K-means and KNN?', 'K-means is unsupervised clustering, where K is the number of clusters. KNN is supervised classification, where K is the number of neighbours that vote.', 'নাম কাছাকাছি, কাজ আলাদা। ভাইভার প্রিয় ফাঁদ।')
    ] });
})();
