/* 🎓 লেকচারার প্রস্তুতি — অংশ ৮: সাম্প্রতিক প্রশ্নপত্র থেকে network, cyber security, OS, database, SE, AI, compiler;
   নতুন বিষয়: sec (Cyber Security), rs (গবেষণা ও পরিসংখ্যান), apt (গণিত ও ইংরেজি)। শেষে টপিক গণনা ১০টি পরীক্ষায় হালনাগাদ */
(function () {
  'use strict';
  const W = (m, q, b, a, x, o = {}) => ({ m, q, b, a, x, ...o });
  const V = (q, a, x, f, u) => ({ q, a, x, f, u });
  const L = window.LECT, of = id => L.find(s => s.id === id);
  const before = (id, s) => L.splice(L.findIndex(x => x.id === id), 0, s);
  const tag = (id, kind, start, u) => { const q = of(id)[kind].find(x => x.q.startsWith(start)); if (!q) throw new Error('tag: ' + id + ' ' + start); q.u = q.u ? q.u + ', ' + u : u; };
  const FLOW = (w, h, nodes, edges) => ({ w, h, nodes, edges: edges.map(([a, b, l, c]) => [a, b, l || '', c === undefined ? 'arrow' : c]) });
  const NET = 'Bank Network 2026', AP = 'Bank AP 2026', AME = 'Bangladesh Bank AME', BB = 'Bangladesh Bank 2026', PSC = 'BPSC 2025', MSC = 'BUET MSc 2026', B5 = 'BAUST 2025', B6 = 'BAUST 2026';

  // ═══════════ Networking ═══════════
  of('net').map.push('VLSM, STP, OSPF, BGP, PAT, HTTP');
  of('net').written.push(
    W(10, 'Using VLSM, divide 10.100.0.0/22 among three departments: A needs 250 hosts, B needs 120 and C needs 50. Show the order of allocation.', 'VLSM দিয়ে 10.100.0.0/22 ভাগ করো: A 250, B 120, C 50 host।',
      'Allocate the **largest department first**, so that every block starts on its own boundary. For each one choose the smallest block with 2ʰ − 2 ≥ the hosts needed.',
      'বড় সোফা আগে ঘরে ঢোকাও, তারপর চেয়ার, শেষে টুল। উল্টোটা করলে মাঝে মাঝে ফাঁক পড়ে, বড়টা আর ঢোকে না।',
      { u: NET, lab: ['subnet', '10.100.1.128/26'], tb: [['Dept', 'Hosts', 'Block', 'Network', 'Mask', 'Usable range', 'Broadcast'], ['A', '250', '2⁸ − 2 = 254', '10.100.0.0/24', '255.255.255.0', '10.100.0.1 – 10.100.0.254', '10.100.0.255'], ['B', '120', '2⁷ − 2 = 126', '10.100.1.0/25', '255.255.255.128', '10.100.1.1 – 10.100.1.126', '10.100.1.127'], ['C', '50', '2⁶ − 2 = 62', '10.100.1.128/26', '255.255.255.192', '10.100.1.129 – 10.100.1.190', '10.100.1.191']], end: 'Still free: 10.100.1.192/26 and 10.100.2.0/23. With equal /24 blocks, B and C would waste 134 and 204 addresses.' }),
    W(5, 'Divide 192.168.10.0/24 into four equal subnets. Give the network address, mask, usable range and broadcast address of each.', '192.168.10.0/24-কে চার সমান ভাগ করো।',
      'Four subnets need 2 borrowed bits (2² = 4), so the prefix becomes /26 and the mask 255.255.255.192. The block size is 256 − 192 = 64, with 62 usable hosts.',
      'চার টুকরো কেক, প্রতি টুকরো 64। শুরুগুলো 0, 64, 128, 192। পরের শুরুর আগেরটাই broadcast। **তিন** subnet চাইলেও 2 বিটই লাগে, একটা ভাগ হাতে থেকে যায়।',
      { u: NET + ', ' + PSC, lab: ['subnet', '192.168.10.64/26'], tb: [['Subnet', 'Network', 'Usable range', 'Broadcast'], ['1', '192.168.10.0', '192.168.10.1 – 192.168.10.62', '192.168.10.63'], ['2', '192.168.10.64', '192.168.10.65 – 192.168.10.126', '192.168.10.127'], ['3', '192.168.10.128', '192.168.10.129 – 192.168.10.190', '192.168.10.191'], ['4', '192.168.10.192', '192.168.10.193 – 192.168.10.254', '192.168.10.255']], end: 'The address 63 is a **directed broadcast** for subnet 1. The **limited broadcast** 255.255.255.255 is the same for all subnets and is never forwarded by a router.' }),
    W(5, 'At which OSI layer does a router work, and what is its data unit called? Summarise 10.1.0.0/24, 10.1.1.0/24, 10.1.2.0/24 and 10.1.3.0/24 into one route.', 'Router কোন স্তরে? PDU কী? চারটা /24-কে এক route-এ আনো।',
      'A router works at **layer 3, the network layer**, and its data unit is the **packet**. The four routes become **10.1.0.0/22**.',
      'চারটা পাশাপাশি বাড়ির এক ঠিকানা: তৃতীয় সংখ্যার যে কয়টা বিট সবার এক, সেটুকুই রাখো।',
      { u: AME, tb: [['Third octet', 'Binary'], ['0', '000000 00'], ['1', '000000 01'], ['2', '000000 10'], ['3', '000000 11']], end: 'The first 16 + 6 = 22 bits are the same, so the prefix is /22 (mask 255.255.252.0). It works because there are 2² routes, they are next to each other, and the first one starts at a multiple of 4.' }),
    W(10, 'What is the purpose of the Spanning Tree Protocol? How do switching loops occur, and how does STP prevent them?', 'STP কেন লাগে? Loop কীভাবে হয়, STP কীভাবে থামায়?',
      'Switches are joined by extra links so that one broken cable does not stop the network. These extra links make loops. **STP (IEEE 802.1D)** keeps the physical loop but blocks some ports, so that the active paths form a tree.',
      'তিন গ্রামের মাঝে গোল রাস্তা, আর একটা গুজব ঘুরছে: থামার কোনো কারণ নেই, কারণ Ethernet frame-এ **TTL নেই**। STP এক রাস্তায় ব্যারিকেড দেয়। অন্য রাস্তা ভাঙলে ব্যারিকেড তুলে নেয়।',
      { u: NET, fig: FLOW(520, 220, { A: [260, 40, 'SW1: root bridge', 'cur'], B: [110, 170, 'SW2', 'good'], C: [410, 170, 'SW3', 'good'] }, [['A', 'B', 'forwarding', 'good'], ['A', 'C', 'forwarding', 'good'], ['B', 'C', 'blocked', 'bad']]),
        ls: ['**Loop:** a broadcast frame is sent out of every other port of each switch, so it goes round for ever. The results are a broadcast storm, repeated copies of frames and an unstable MAC address table.', '**Root bridge:** the switch with the lowest bridge ID (priority, then MAC address) is elected by exchanging BPDUs.', '**Root port:** every other switch chooses its port with the lowest path cost to the root.', '**Designated port:** each link keeps one port with the lowest cost to the root.', '**Blocked:** all the remaining ports stop forwarding data but still listen to BPDUs. If a link fails, a blocked port is opened.'], end: 'Classic STP needs about 30 to 50 seconds to recover. Rapid STP (802.1w) usually needs a few seconds or less.' }),
    W(10, 'Explain the role of link-state advertisements in OSPF and how the Dijkstra SPF algorithm uses them to build the routing table.', 'OSPF-এ LSA কী করে, আর Dijkstra দিয়ে routing table কীভাবে হয়?',
      'OSPF is a **link-state** interior routing protocol. Each router describes its own links, neighbours and costs in an **LSA** and floods it through the area. So every router holds the same map, the link-state database (LSDB), and runs Dijkstra on it with itself as the root.',
      'প্রত্যেকে নিজের পাড়ার রাস্তা এঁকে সবাইকে পাঠায়। সব টুকরো জুড়ে সবার হাতে একই মানচিত্র। তারপর যে যার বাড়ি থেকে ছোট পথ বের করে।',
      { u: NET, ls: ['Neighbours find each other with Hello packets.', 'LSAs are flooded. Each has a sequence number, so an old copy is not used again.', 'Every router in the area builds an identical LSDB, which is a weighted graph. The cost is usually the reference bandwidth divided by the link bandwidth.', 'Each router runs SPF and gets its tree of shortest paths.', 'The **next hop** of each path goes into the routing table. A change in a link causes a new LSA and a new SPF run.'],
        fig: { w: 520, h: 200, nodes: { A: [55, 100, 'R1', 'cur', 'oval'], B: [240, 35, 'R2', '', 'oval'], C: [240, 165, 'R3', '', 'oval'], D: [440, 100, 'R4', '', 'oval'] }, edges: [['A', 'B', '10', ''], ['A', 'C', '5', 'good'], ['B', 'C', '3', 'good'], ['B', 'D', '2', 'good'], ['C', 'D', '9', '']] }, figcap: { bn: 'R1-এর SPF tree সবুজ', en: 'The SPF tree of R1 is green' },
        tb: [['Destination', 'Best path from R1', 'Cost', 'Next hop'], ['R3', 'R1 → R3', '5', 'R3'], ['R2', 'R1 → R3 → R2', '8', 'R3'], ['R4', 'R1 → R3 → R2 → R4', '10', 'R3']] }),
    W(5, 'List the first steps of the BGP path-selection process in order and say what each one prefers.', 'BGP কোন ক্রমে সেরা পথ বাছে?',
      'BGP compares the routes to the same prefix step by step and stops at the first difference. A route is considered only if its next hop can be reached.',
      'চাকরির বাছাইয়ের মতো: প্রথম শর্তে সমান হলে তবেই দ্বিতীয় শর্ত। **Weight আর local preference: বেশি ভালো; AS path আর MED: কম ভালো।**',
      { u: NET, tb: [['Step', 'Attribute', 'Prefer', 'Meaning'], ['1', 'Weight (Cisco only)', 'Highest', 'Local to one router'], ['2', 'Local preference', 'Highest', 'The exit chosen by the whole AS'], ['3', 'Locally originated', 'Own route', 'Made by this router (network or aggregate)'], ['4', 'AS path', 'Shortest', 'Fewer autonomous systems on the way'], ['5', 'Origin', 'IGP, then EGP, then incomplete', 'How the route entered BGP'], ['6', 'MED', 'Lowest', 'A hint from the neighbouring AS about the way in']], end: 'After these come eBGP over iBGP, the lowest IGP cost to the next hop, and tie-breakers such as the lowest router ID.' }),
    W(5, 'Explain Port Address Translation (PAT). Why is it more common than static or dynamic NAT?', 'PAT কীভাবে কাজ করে? Static বা dynamic NAT-এর চেয়ে বেশি চলে কেন?',
      'PAT (NAT overload) lets many private addresses share **one public address**. The router replaces the source address and gives each connection its own source port. It keeps the pair in a table, and uses the port of the reply to find the right computer.',
      'অফিসের এক ফোন নম্বর, ভেতরে অনেক extension। বাইরে সবাই এক নম্বর দেখে, ভেতরে extension ধরে ঠিক মানুষের কাছে যায়।',
      { u: NET, tb: [['Inside', 'Outside (after PAT)', 'Server'], ['192.168.0.10 : 51000', '203.0.113.5 : 40001', '8.8.8.8 : 53'], ['192.168.0.11 : 51000', '203.0.113.5 : 40002', '8.8.8.8 : 53']], end: 'Static NAT needs one public address for each computer, and dynamic NAT needs one for each computer that is online. PAT needs one for thousands of connections, which saves IPv4 addresses and money. A drawback is that a connection from outside needs port forwarding.' }),
    W(5, 'What is a network topology? Compare the common topologies.', 'Network topology কী? ধরনগুলোর তুলনা করো।',
      'A topology is the arrangement of the nodes and links of a network. The **physical** topology is the layout of the cables; the **logical** topology is the path of the data.',
      'বাস্তবে প্রায় সব অফিস **star**। Mesh-এর তার গোনার সূত্রটা লিখে দাও: n(n − 1)/2।',
      { u: NET, tb: [['Topology', 'Shape', 'Advantage', 'Disadvantage'], ['Bus', 'All on one cable', 'Cheap, little cable', 'A break in the cable stops everyone'], ['Star', 'All joined to a switch', 'Easy to add and to find faults', 'The switch is a single point of failure'], ['Ring', 'Each joined to two neighbours', 'No collisions with a token', 'One break can stop the ring'], ['Mesh', 'Every pair joined', 'Very reliable', 'n(n − 1)/2 links: expensive'], ['Tree', 'Stars joined in levels', 'Easy to grow', 'Depends on the upper levels'], ['Hybrid', 'A mixture', 'Fits the need', 'Complex design']] }),
    W(5, 'A computer can ping 8.8.8.8 but cannot open websites by name. What is the likely cause? How would you find and solve it?', '8.8.8.8 ping হয়, কিন্তু নাম দিয়ে সাইট খোলে না। সমস্যা কোথায়?',
      'The ping shows that the cable, IP address, gateway and route are working. The likely cause is **DNS**: a wrong or unreachable DNS server, a bad cached entry, or a firewall that blocks port 53.',
      'ফোন কাজ করছে, নম্বর চাপলে কল যায়, শুধু **ফোনবুকটা** হারিয়েছে। DNS হলো সেই ফোনবুক।',
      { u: NET, ls: ['`ipconfig /all` (Linux: `resolvectl status`): see which DNS server is set.', '`nslookup example.com`: does the name resolve? If not, the fault is DNS.', '`nslookup example.com 8.8.8.8`: if this works, the configured DNS server is the problem.', '`ipconfig /flushdns`: clear the cache, and look at the hosts file.', 'Set a working DNS server, by hand or in DHCP for everyone. If needed, allow port 53 (UDP and TCP) in the firewall.', 'Test again. If the name resolves but the page still does not open, check the proxy and ports 80 and 443.'] }),
    W(10, 'Differentiate between HTTP and HTTPS. Explain the request–response cycle and the common HTTP methods.', 'HTTP ও HTTPS-এর পার্থক্য, request–response চক্র আর method-গুলো লেখো।',
      'HTTP is the application-layer protocol of the web. It is **stateless**: every request is independent, so cookies or tokens are used to remember a user. HTTPS is HTTP inside a **TLS** connection.',
      'HTTP = পোস্টকার্ড, পিয়ন পড়তে পারে। HTTPS = সিল করা খাম, আর প্রেরকের পরিচয়পত্রও (certificate) সাথে।',
      { u: AP, tb: [['', 'HTTP', 'HTTPS'], ['Port', '80', '443'], ['Encryption', 'None: anyone on the way can read it', 'TLS encrypts the data'], ['Integrity', 'Can be changed on the way', 'A change is detected'], ['Server identity', 'Not checked', 'Checked with a certificate'], ['Use', 'Should be avoided', 'Standard for all sites']],
        ls: ['The browser finds the IP address through DNS.', 'It opens a TCP connection; for HTTPS a TLS handshake follows.', 'It sends a request: method, path, headers and perhaps a body.', 'The server processes it and returns a status code, headers and a body. 200 means OK, 301 moved, 404 not found and 500 server error.', 'The browser draws the page and asks for the images, styles and scripts it needs.'],
        end: '**GET** reads, **POST** creates or sends data, **PUT** replaces, **PATCH** changes a part, **DELETE** removes, **HEAD** asks only for the headers. GET, PUT and DELETE are idempotent: repeating them has the same effect as doing them once.' }),
    W(5, 'Compare circuit switching and packet switching.', 'Circuit switching আর packet switching-এর তুলনা করো।',
      'In **circuit switching** a path with fixed capacity is reserved before any data flows, as in the old telephone network. In **packet switching** the data is cut into packets that share the links, as in the Internet.',
      'পুরো রাস্তা ভাড়া নেওয়া, নাকি সবার সাথে রাস্তা ভাগ করে চলা। ফাঁকা সময়ে প্রথমটা অপচয়।',
      { u: PSC, tb: [['', 'Circuit switching', 'Packet switching'], ['Set-up', 'Needed before sending', 'Not needed for datagrams'], ['Capacity', 'Reserved', 'Shared on demand'], ['Delay', 'Set-up delay, then constant', 'Changes with queues'], ['When busy', 'New calls are refused', 'Packets wait or are dropped'], ['Efficiency', 'Low for bursty traffic', 'High'], ['Order', 'Always in order', 'May arrive out of order'], ['Example', 'PSTN telephone', 'Internet (IP)']] })
  );
  tag('net', 'written', 'Draw the OSI reference model', [AP, NET, PSC].join(', '));
  tag('net', 'written', 'Differentiate between IPv4 and IPv6', NET);
  of('net').viva.push(
    V('What replaces ARP in IPv6?', 'The Neighbour Discovery Protocol (NDP), which uses ICMPv6 neighbour solicitation and advertisement messages sent by multicast. IPv6 has no broadcast.', 'চিৎকার করে সবাইকে না ডেকে শুধু দরকারি দলটাকে ডাকা।', null, NET),
    V('What are the parts of https://www.bb.org.bd/index.php?', 'https is the scheme (protocol), www.bb.org.bd is the host (domain name), and /index.php is the path of the resource on that server.', 'কীভাবে যাব, কার বাড়ি, কোন ঘর।', null, BB),
    V('PC1 is 192.168.10.11/24 and PC3 is 192.168.20.11/24. How does a packet get from PC1 to PC3?', 'They are in different networks, so PC1 sends the frame to the MAC address of its default gateway. The router removes that frame, looks up 192.168.20.0/24 and sends a new frame to the MAC address of PC3. The IP addresses stay the same; the MAC addresses change at every hop.', 'খামের ওপরের ঠিকানা (IP) একই থাকে, বাহক (MAC) প্রতি ধাপে বদলায়।')
  );

  // ═══════════ 🔐 Cyber Security ═══════════
  before('os', { id: 'sec', icon: '🔐', title: { bn: 'Cyber Security', en: 'Cyber Security' }, map: ['CIA triad, 2FA', 'Risk, threat, vulnerability', 'SSL/TLS', 'DMZ, firewall, IDS, IPS', 'MitM, ARP spoofing', 'Ransomware', 'Backup'],
    written: [
      W(5, 'What is two-factor authentication? Define the CIA triad with an example of each part.', '2FA কী? CIA triad উদাহরণসহ লেখো।',
        '**Two-factor authentication** asks for two proofs of **different** kinds: something you know (password, PIN), something you have (phone, smart card) or something you are (fingerprint). For example, online banking asks for a password and then a code from an app. A password and a PIN together are not 2FA, because both are things you know.',
        'ATM-ই 2FA: কার্ড (আছে) আর PIN (জানি)। শুধু কার্ড চুরি হলে টাকা যায় না।',
        { u: [PSC, BB].join(', '), tb: [['Principle', 'Meaning', 'Broken when', 'Protected by'], ['Confidentiality', 'Only allowed people can read the data', 'A customer list is leaked', 'Encryption, access control'], ['Integrity', 'Data is correct and not secretly changed', 'An account balance is altered', 'Hashes, digital signatures, constraints'], ['Availability', 'The service works when it is needed', 'A DDoS attack stops the site', 'Backups, redundancy, rate limits']], end: 'An SMS code is better than nothing but can be stolen by SIM swapping. An authenticator app or a hardware key is stronger.' }),
      W(10, 'Explain risk, threat and vulnerability. Explain SSL and TLS and the steps of the TLS handshake.', 'Risk, threat, vulnerability কী? SSL/TLS আর handshake বোঝাও।',
        'A **vulnerability** is a weakness, a **threat** is something that may use it, and the **risk** is the expected loss: how likely it is, combined with how much damage it would do.',
        'ভাঙা তালা = vulnerability, পাড়ার চোর = threat, আলমারিতে কত গয়না আর চোর আসার সম্ভাবনা = risk। চোরকে সরানো যায় না, কিন্তু তালাটা সারানো যায়।',
        { u: B6, tb: [['', 'SSL', 'TLS'], ['What it is', 'The older protocol by Netscape', 'Its successor, an IETF standard'], ['Versions', '2.0 and 3.0', '1.0, 1.1, 1.2, 1.3'], ['State today', 'Broken; must not be used', '1.2 and 1.3 are in use; 1.0 and 1.1 are retired']],
          ls: ['**Client hello:** the browser sends the TLS versions and ciphers it supports, a random number and, in TLS 1.3, its Diffie–Hellman key share.', '**Server hello:** the server chooses a cipher and sends its own key share.', '**Certificate:** the server sends its certificate and signs the handshake. The browser checks the name, the dates and the signature of the certificate authority.', '**Keys:** both sides calculate the same session key. The key itself is never sent.', '**Finished:** both confirm the handshake, and the data is then encrypted with a fast symmetric cipher such as AES-GCM.'], end: 'People still say "SSL certificate", but the protocol in use is TLS. TLS 1.3 needs one round trip instead of two.' }),
      W(5, 'What is a demilitarised zone (DMZ) in network security? Draw a standard DMZ architecture.', 'DMZ কী? ছবি এঁকে দেখাও।',
        'A **DMZ** is a separate network between the Internet and the internal network. Servers that the public must reach, such as web, mail and DNS servers, are placed there. If one of them is attacked, the attacker is still outside the internal network.',
        'বাড়ির বৈঠকখানা: অতিথি এখান পর্যন্ত আসতে পারে, শোবার ঘরে যেতে আরেকটা দরজা।',
        { u: B6, fig: FLOW(680, 220, { I: [60, 70, 'Internet', 'bad'], F: [190, 70, 'Outer\nfirewall', 'cur'], D: [345, 70, 'DMZ', 'key'], G: [490, 70, 'Inner\nfirewall', 'cur'], N: [615, 70, 'Internal\nnetwork', 'good'], S: [345, 175, 'Web, mail and\nDNS servers'] }, [['I', 'F'], ['F', 'D'], ['D', 'G'], ['G', 'N'], ['D', 'S', '', '']]),
          ls: ['Internet → DMZ: only the needed ports, such as 80 and 443.', 'DMZ → internal: blocked, except one exact rule such as web server to database port.', 'Internal → DMZ and Internet: allowed as needed.', 'Internet → internal: always blocked.'], end: 'A cheaper design uses one firewall with three interfaces (outside, inside, DMZ). Two firewalls are safer, because one mistake does not open everything.' }),
      W(5, 'Differentiate between a firewall, an IDS and an IPS. How does each one protect a network?', 'Firewall, IDS, IPS-এর পার্থক্য কী?',
        'A **firewall** decides which traffic may pass, an **IDS** watches and warns, and an **IPS** watches and blocks at once.',
        'গেটের দারোয়ান (তালিকা দেখে ঢোকায়), CCTV (দেখে আর জানায়), আর ভেতরের নিরাপত্তারক্ষী (দেখেই ধরে ফেলে)।',
        { u: NET, tb: [['', 'Firewall', 'IDS', 'IPS'], ['Looks at', 'Addresses, ports, connection state', 'Content and behaviour of traffic', 'Content and behaviour of traffic'], ['Position', 'In the path', 'Beside the path (gets a copy)', 'In the path'], ['Action', 'Allow or deny by rule', 'Alert only', 'Alert and drop'], ['If it is wrong', 'A needed service is blocked', 'A false alarm', 'Good traffic is dropped'], ['Example', 'Block port 23 from outside', 'Report a port scan', 'Drop an SQL injection attempt']], end: 'Detection works by signatures (known attacks) or by anomalies (unusual behaviour). A next-generation firewall combines all three jobs.' }),
      W(5, 'How can a man-in-the-middle attack harm an online banking customer? Which technologies reduce the risk?', 'MitM আক্রমণে গ্রাহকের কী ক্ষতি হয়, কীভাবে ঠেকাবে?',
        'The attacker secretly stands between the customer and the bank, for example with a false Wi-Fi hotspot, ARP spoofing or DNS spoofing. They can read the password, steal the session cookie, or change the account number in a transfer.',
        'চিঠি দুজনের মাঝখানের একজন খুলে পড়ে, বদলে, আবার সিল করে পাঠাচ্ছে। দুই পক্ষই ভাবছে সরাসরি কথা হচ্ছে।',
        { u: NET, ls: ['**TLS with a valid certificate** on every page, and TLS 1.2 or later only.', '**HSTS**, so that the browser never falls back to HTTP.', '**Certificate pinning** in the mobile app.', '**Strong 2FA** and transaction signing: the code depends on the amount and the receiver, so a changed transfer fails.', '**Secure cookies** (Secure, HttpOnly, SameSite) and short sessions.', 'In the network: dynamic ARP inspection and DHCP snooping.', 'For customers: never ignore a certificate warning, and avoid public Wi-Fi for banking.'] }),
      W(10, 'What is Dynamic ARP Inspection? Explain how it uses the DHCP snooping database to stop ARP spoofing in a switched network.', 'DAI কী? DHCP snooping দিয়ে ARP spoofing কীভাবে ঠেকায়?',
        'ARP has no authentication: a computer believes any reply. In **ARP spoofing** the attacker says "the gateway\'s IP is at my MAC address", so the traffic of the victim passes through the attacker. **DAI** is a switch feature that checks every ARP packet and drops the false ones.',
        'ক্লাসে কেউ বলল "আমি রোল ১"। স্যার হাজিরা খাতা (binding table) মিলিয়ে দেখলেন: রোল ১ তো অন্যজন! কথাটা ওখানেই বাতিল।',
        { u: NET, tb: [['IP address', 'MAC address', 'VLAN', 'Port'], ['192.168.1.10', 'AA:AA:AA:AA:AA:10', '10', 'Fa0/1'], ['192.168.1.20', 'BB:BB:BB:BB:BB:20', '10', 'Fa0/2']],
          ls: ['**DHCP snooping** watches the DHCP messages and records which IP address was given to which MAC address, on which VLAN and port. This is the binding table above.', 'Ports to users are **untrusted**; ports to other switches and the DHCP server are **trusted**.', 'An ARP packet from an untrusted port is compared with the table.', 'If the IP and MAC addresses match on that VLAN and port, it is forwarded.', 'If not, it is dropped and logged. For example, Fa0/2 claiming 192.168.1.10 fails.', 'Computers with fixed addresses are not in the table, so they need a static entry (an ARP ACL).'], end: 'DAI also limits the number of ARP packets for each second on untrusted ports, which stops ARP floods.' }),
      W(10, 'Several computers in a bank branch are encrypted by ransomware. What should the IT team do, in order of time?', 'ব্যাংকের শাখায় ransomware ধরেছে। IT দল পরপর কী করবে?',
        'Contain first, then investigate, then restore. The order matters: restoring into a network that is still infected destroys the new copy as well.',
        'আগুন লাগলে আগে ছড়ানো থামাও, তারপর কারণ খোঁজো, তারপর ঘর সারাও। আগুন না নিভিয়ে নতুন আসবাব এনো না।',
        { u: NET, ls: ['**Isolate** the infected computers at once: unplug the cable and turn off Wi-Fi. Do not switch them off if possible, because evidence is in the memory.', '**Protect what is clean:** separate the branch from the main network, and disconnect the backups.', '**Report** to the security team, the management and the incident response plan; in a bank, also to the regulator as the rules require.', '**Keep evidence:** take disk and memory images, logs and the ransom note. Identify the type of ransomware.', '**Find the entry point:** an email, a stolen password or an unpatched service. Block it and the related addresses.', '**Remove:** rebuild the computers from clean images, and change all passwords, administrators first.', '**Restore** from a backup that has been checked and is older than the infection. Test before joining the network again.', '**Learn:** write a report, install patches, train the staff, and improve backups and network separation.'], end: 'Paying is discouraged: there is no promise of getting the data back, and it pays for the next attack. A free decryption tool sometimes exists (see the No More Ransom project).' }),
      W(5, 'A server suddenly starts to send abnormal traffic to outside systems. What could be the cause and what should be done at once?', 'সার্ভার হঠাৎ বাইরে অস্বাভাবিক traffic পাঠাচ্ছে। কারণ ও করণীয়?',
        'The most likely cause is that the server has been **compromised**: it is part of a botnet (DDoS or spam), or data is being stolen. Other causes are a crypto-miner, an open relay or proxy, or an honest one such as a wrong backup job.',
        'আগে নিশ্চিত হও এটা নিজেদের backup কি না, তবে দেরি না করে বেরোনোর দরজাটা সীমিত করো।',
        { u: AME, ls: ['Look at the traffic: destination, port, amount and start time (`netstat -ano`, `ss -tunap`, firewall logs).', 'Isolate the server, or block its outgoing traffic except for what is needed.', 'Find the process, the user and any new scheduled tasks or accounts. Keep images and logs.', 'Change the passwords and keys that were stored on it.', 'Rebuild from a clean image, patch, and restore the data.', 'Check other servers for the same signs, and allow only needed outgoing traffic in future.'] }),
      W(10, 'Differentiate between full, incremental and differential backups. Recommend a strategy for a bank that must keep data loss and recovery time small.', 'Full, incremental, differential backup-এর পার্থক্য; ব্যাংকের জন্য কোনটা?',
        'A **full** backup copies everything. An **incremental** backup copies what changed since the **last backup of any kind**. A **differential** backup copies what changed since the **last full backup**.',
        'শুক্রবার পুরো খাতা ফটোকপি। Incremental: প্রতিদিন শুধু **সেদিনের** পাতা। Differential: প্রতিদিন **শুক্রবারের পর থেকে** সব পাতা। প্রথমটা নিতে কম সময়, দ্বিতীয়টা ফেরাতে কম ঝামেলা।',
        { u: AP, tb: [['', 'Full', 'Incremental', 'Differential'], ['Backup time', 'Longest', 'Shortest', 'Grows each day'], ['Space', 'Most', 'Least', 'Medium'], ['To restore Wednesday (full on Sunday)', 'Wednesday\'s full', 'Sunday + Mon + Tue + Wed', 'Sunday + Wed'], ['Restore time', 'Shortest', 'Longest', 'Medium'], ['Risk', 'One copy is enough', 'One bad link breaks the chain', 'Two copies needed']],
          ls: ['Two numbers decide the design: **RPO**, how much data may be lost, and **RTO**, how long the service may be down. For a bank both are close to zero.', 'Replicate the database in real time to a second site (synchronous nearby, asynchronous far away).', 'Back up the transaction log every few minutes, so the database can be restored to any moment.', 'Take a full backup every week and a differential every day.', 'Follow **3-2-1**: three copies, on two kinds of storage, one away from the site, with one copy that cannot be changed (against ransomware).', 'Encrypt the backups and practise a restore regularly. A backup that has never been restored is only a hope.'], end: 'Replication does not replace backup: a wrong DELETE is copied to the second site in a moment.' }),
      W(5, 'Discuss five advantages and five challenges of mobile banking.', 'Mobile banking-এর পাঁচ সুবিধা ও পাঁচ চ্যালেঞ্জ লেখো।',
        'Mobile banking lets customers use financial services from a phone. In Bangladesh, mobile financial services have brought many people without a bank account into the system.',
        'প্রতিটি পয়েন্টে একটা করে দেশি উদাহরণ দাও: গার্মেন্টসের বেতন, গ্রামে টাকা পাঠানো, OTP প্রতারণা।',
        { u: BB, tb: [['Advantages', 'Challenges'], ['Service at any time and place', 'Fraud: OTP theft, phishing and fake calls'], ['Reaches people far from a branch', 'Weak digital skills of many users'], ['Fast transfers, bills and salaries', 'Network and server failures'], ['Lower cost than branches', 'Lost phones and SIM swapping'], ['A digital record of every transaction', 'Charges, privacy and following the rules']] })
    ],
    viva: [
      V('What are the three basic principles of information security?', 'Confidentiality, integrity and availability, known as the CIA triad. Authentication, authorisation and non-repudiation support them.', 'গোপন থাকবে, ঠিক থাকবে, পাওয়া যাবে।', null, BB),
      V('How should passwords be stored?', 'Never as plain text. Store a salted hash made by a slow function such as Argon2, bcrypt or scrypt. The salt is random for each user, so equal passwords have different hashes and prepared tables do not work.', 'দোকানদার আসল চাবি রাখে না, শুধু চাবির ছাপ; আর প্রতি ছাপে আলাদা দাগ।', ['Why not SHA-256 alone?', 'It is very fast, so an attacker can try billions of guesses each second.'], AP),
      V('What is the difference between authentication and authorisation?', 'Authentication checks who you are. Authorisation decides what you may do.', 'পরিচয়পত্র দেখানো, আর কোন ঘরে ঢুকতে পারবে।'),
      V('What is phishing?', 'A false message or website that looks real and tricks a person into giving a password, a code or money. Training, email filtering and hardware keys reduce it.', 'টোপ ফেলে মাছ ধরা।'),
      V('What is the difference between a virus, a worm and a Trojan?', 'A virus attaches to a file and needs someone to run it. A worm spreads by itself through a network. A Trojan looks useful but does harm secretly.', 'সংক্রমিত ফাইল, নিজে হাঁটে, ছদ্মবেশী।'),
      V('What is a zero-day vulnerability?', 'A weakness that attackers know before the maker has released a correction, so there have been zero days to patch it.', 'তালার মিস্ত্রি জানার আগেই চোর জানে।'),
      V('What is a DDoS attack?', 'Many computers, often a botnet, send so much traffic that a service cannot answer real users. Rate limiting, filtering and a content delivery network help.', 'দোকানে হাজার ভুয়া ক্রেতার ভিড়, আসল ক্রেতা ঢুকতে পারে না।')
    ] });

  // ═══════════ Operating System ═══════════
  of('os').map.push('Buddy system, kernels, Linux commands, booting');
  of('os').written.push(
    W(10, 'Explain the buddy system of memory allocation with an example.', 'Buddy system উদাহরণসহ বোঝাও।',
      'The buddy system gives memory in blocks whose sizes are **powers of two**. A request is rounded up. If no block of that size is free, a larger block is split into two equal **buddies** until the size fits. When a block is freed and its buddy is also free, the two are merged again.',
      'এক পাউরুটি: আধখানা চাইলে মাঝে কাটো, সিকি চাইলে আধখানাকে আবার কাটো। ফেরত এলে **নিজের জোড়ার** সাথেই শুধু জোড়া লাগে, পাশের যেকোনো টুকরোর সাথে নয়।',
      { u: B5, tb: [['Event (1024 KB in total)', 'Block given', 'Free blocks after it (start: size)'], ['Start', '–', '0: 1024'], ['A asks for 70 KB', '128 KB at 0', '128: 128, 256: 256, 512: 512'], ['B asks for 35 KB', '64 KB at 128', '192: 64, 256: 256, 512: 512'], ['C asks for 80 KB', '128 KB at 256', '192: 64, 384: 128, 512: 512'], ['A is freed', '–', '0: 128, 192: 64, 384: 128, 512: 512'], ['B is freed', '–', '0: 256, 384: 128, 512: 512 (64 + 64, then 128 + 128)'], ['C is freed', '–', '0: 1024 (everything merges)']],
        ls: ['The buddy is found quickly: buddy address = address XOR size. For the 64 KB block at 128, the buddy is 128 XOR 64 = 192.', 'Advantage: splitting and merging are fast, O(log n), and there is little external fragmentation.', 'Disadvantage: internal fragmentation. Here A wastes 128 − 70 = 58 KB.'], end: 'Linux uses the buddy system for physical pages, with the slab allocator on top of it for small objects.' }),
    W(5, 'A machine has 64 MB of physical memory, a 32-bit virtual address and 4 KB pages. Find the size of a single-level page table. What is the size if each entry takes 8 bytes?', '64 MB RAM, 32-bit ঠিকানা, 4 KB page: page table কত বড়? Entry 8 byte হলে?',
      'The number of entries depends on the **virtual** address; the size of an entry depends on the **physical** memory. With 2-byte entries the table needs **2 MB**; with 8-byte entries it needs **8 MB**.',
      'দুটো আলাদা প্রশ্ন: কয়টা সারি (virtual থেকে), আর প্রতি সারিতে কত বিট (physical থেকে)। Entry-র মাপ দেওয়া থাকলে দ্বিতীয় হিসাব লাগবে না।',
      { u: [B5, B6, PSC].join(', '), ls: ['Page size 4 KB = 2¹² bytes, so the offset has 12 bits.', 'Number of pages = 2³² / 2¹² = 2²⁰ = 1,048,576 entries.', 'Number of frames = 64 MB / 4 KB = 2²⁶ / 2¹² = 2¹⁴, so a frame number needs 14 bits.', 'With two or fewer control bits, an entry fits in 16 bits = 2 bytes. Size = 2²⁰ × 2 = 2 MB.', 'With 8-byte entries: 2²⁰ × 8 = 8 MB, whatever the size of the RAM.'], end: 'Every process has its own table, so this is a lot of memory. Multilevel page tables keep only the parts that are used.' }),
    W(10, 'Compare a microkernel with a monolithic (macro) kernel. Name the parts of the I/O manager of Windows NT.', 'Micro ও macro (monolithic) kernel-এর পার্থক্য; Windows NT-র I/O manager-এর অংশগুলো কী?',
      'A **monolithic kernel** runs all operating system services in kernel mode as one program. A **microkernel** keeps only the minimum there (scheduling, memory basics and message passing) and runs drivers and file systems as user processes.',
      'এক বিশাল অফিসে সবাই এক ঘরে (দ্রুত, কিন্তু একজনের আগুনে সব পোড়ে), নাকি আলাদা ঘর (নিরাপদ, কিন্তু চিঠি চালাচালি লাগে)।',
      { u: B6, tb: [['', 'Monolithic', 'Microkernel'], ['In kernel mode', 'Everything', 'Only the minimum'], ['Communication', 'Function calls: fast', 'Messages: slower'], ['A driver fails', 'May stop the whole system', 'Only that service restarts'], ['Adding a service', 'Change the kernel or load a module', 'Add a user process'], ['Examples', 'Linux, traditional Unix', 'MINIX 3, QNX, L4']],
        ls: ['**File system drivers**, such as NTFS and FAT.', '**Cache manager**, one cache for all file systems.', '**Device drivers**, which control the hardware.', '**Network drivers**, such as the redirector and the server.'], end: 'Windows NT is usually called a **hybrid** kernel: it is layered like a microkernel design, but the I/O manager and its drivers run in kernel mode for speed. Each request travels through the layers as an I/O request packet (IRP).' }),
    W(5, 'What is a process? Explain its states and define a context switch with an example.', 'Process কী, তার অবস্থাগুলো কী, context switch উদাহরণসহ লেখো।',
      'A process is a program in execution, with its own memory, registers and open files. A **context switch** saves the state of the running process in its process control block (PCB) and loads the state of another.',
      'রান্নার মাঝে ফোন এলে চুলা কমিয়ে কোথায় ছিলে মনে রাখা, ফিরে এসে সেখান থেকে শুরু। মনে রাখার কাজটুকু বাড়তি খরচ (overhead)।',
      { u: PSC, fig: FLOW(640, 220, { N: [55, 60, 'New'], R: [200, 60, 'Ready', 'key'], U: [400, 60, 'Running', 'cur'], T: [575, 60, 'Terminated'], W: [300, 180, 'Waiting'] }, [['N', 'R'], ['R', 'U', 'dispatch'], ['U', 'T', 'exit'], ['U', 'W', 'I/O request'], ['W', 'R', 'I/O done']]),
        figcap: { bn: 'সময় শেষ হলে Running আবার Ready হয়; খাতায় সেই উল্টো তিরটাও এঁকো', en: 'When its time slice ends, Running returns to Ready; draw that arrow as well' },
        ls: ['**New:** being created. **Ready:** in memory, waiting for the CPU. **Running:** using the CPU. **Waiting:** waiting for an event such as I/O. **Terminated:** finished.', 'Example: process A asks to read the disk. The kernel saves the registers and program counter of A in PCB A, moves A to Waiting, loads PCB B, and B continues from where it stopped. When the disk is ready, an interrupt moves A to Ready.'] }),
    W(5, 'Explain `chmod 750 backup.sh` and `chown root:admin backup.sh`. Write commands to search for a word in a file, stop a process and show the first 10 lines of a file.', 'chmod 750 আর chown কী করে? শব্দ খোঁজা, process থামানো, প্রথম ১০ লাইন দেখানোর কমান্ড লেখো।',
      'Each digit is the sum of read = 4, write = 2 and execute = 1, for the **owner**, the **group** and **others**. So 750 means rwx r-x ---: the owner can do everything, the group can read and run, and others can do nothing. `chown` sets the owner to root and the group to admin.',
      '7 = 4+2+1, 5 = 4+1, 0 = কিছুই না। তিন অঙ্ক, তিন দল: মালিক, দল, বাকি সবাই।',
      { u: [NET, MSC].join(', '), tb: [['Task', 'Command'], ['The same permission with letters', '`chmod u=rwx,g=rx,o= backup.sh`'], ['Change owner and group of a folder and everything in it', '`chown -R root:admin /data`'], ['Search for a word in a file', '`grep -n "error" app.log`'], ['Find a process and stop it', '`ps aux`, then `kill 1234` (or `kill -9 1234` if it does not stop)'], ['Show the first 10 lines', '`head -n 10 app.log`'], ['See the permissions', '`ls -l backup.sh`']], end: '`kill` sends SIGTERM, which lets the program close its files. `kill -9` sends SIGKILL, which cannot be caught, so use it last.' }),
    W(5, 'What is the role of the BIOS when a PC starts? Describe the steps from power-on to loading the operating system.', 'PC চালু হলে BIOS কী করে? পুরো ক্রম লেখো।',
      'The BIOS (today mostly **UEFI**) is firmware on the motherboard. It tests the hardware, finds a device to start from, and gives control to the boot loader.',
      'ঘুম থেকে ওঠা: হাত-পা ঠিক আছে কি না দেখা (POST), চশমা খোঁজা (boot device), তারপর দিনের কাজ (OS)।',
      { u: PSC, ls: ['Power on: the supply becomes stable and the CPU starts to run the firmware.', '**POST:** the memory, keyboard, graphics and storage are tested. Beeps or codes report errors.', 'The firmware reads the **boot order** and looks for a device that can start.', 'BIOS reads the master boot record in the first sector. UEFI runs a file from the EFI system partition, and Secure Boot can check its signature.', 'The **boot loader** (GRUB, Windows Boot Manager) loads the kernel into RAM.', 'The kernel starts the drivers and the first process, and the login screen appears.'], end: 'If a PC starts from the network although the system is on the SSD, put the SSD (or Windows Boot Manager) first in the boot order and turn off network (PXE) boot.' })
  );
  tag('os', 'written', 'Differentiate between a process and a thread', MSC);
  tag('os', 'written', 'What is a deadlock', [AP, MSC].join(', '));
  tag('os', 'written', 'Distinguish between deadlock prevention', [B5, MSC].join(', '));
  tag('os', 'written', 'What is virtual memory', B5);
  tag('os', 'viva', 'What is a context switch', PSC);
  of('os').viva.push(
    V('Does a cycle in a resource allocation graph always mean deadlock?', 'No. If every resource type has one instance, a cycle means deadlock. If some types have several instances, a cycle is necessary but not enough: another process outside the cycle may release an instance.', 'একটাই কলম হলে আটকে গেছ; বাক্সে কয়েকটা কলম থাকলে কেউ একটা ফেরত দিতে পারে।', ['What is circular wait?', 'P1 waits for P2, P2 waits for P3, and the last one waits for P1.'], AME),
    V('A PC finds its SSD but starts from the network. Which setting do you change?', 'The boot order in the BIOS/UEFI: put the SSD or the Windows Boot Manager first and disable PXE network boot.', 'কার কাছে আগে যাবে সেই তালিকাটা বদলাও।', null, BB),
    V('Can the threads of one process run at the same time?', 'On several cores, yes: that is parallelism. On one core they take turns, which is concurrency. Threads share the memory of the process, while multiprocessing uses separate processes with separate memory.', 'এক রান্নাঘরে দুই রাঁধুনি, নাকি দুই আলাদা রান্নাঘর।', null, MSC)
  );

  // ═══════════ Database ═══════════
  const EMP = `CREATE TABLE employee (emp_id INT PRIMARY KEY, emp_name TEXT, district TEXT, salary INT);
INSERT INTO employee VALUES (101, 'Rahim', 'Khulna', 40000),
  (102, 'Karim', 'Dhaka', 50000),
  (103, 'Salma', 'Khulna', 30000), (104, 'Nila', 'Rajshahi', 60000),
  (105, 'Hasan', NULL, 35000);`;
  of('db').map.push('ER diagram to tables, relational algebra to SQL');
  of('db').written.push(
    W(10, 'From the employee table below, write SQL for: (a) the minimum salary (b) the average salary (c) the minimum and average salary of each district (d) employees whose district is not NULL (e) districts with an average salary above 40,000.', 'একই টেবিল থেকে পাঁচটা কুয়েরি: MIN, AVG, GROUP BY, NULL, HAVING।',
      '`MIN` and `AVG` work on the whole table, or on each group with `GROUP BY`. NULL is tested with `IS NOT NULL`, never with `<> NULL`. A condition on a group goes in `HAVING`.',
      '(c)-তে Hasan-এর জেলা নেই, তবু সে একটা আলাদা দল (NULL) হয়ে আসে। না চাইলে WHERE district IS NOT NULL দাও।',
      { u: MSC, setup: EMP, qs: [['(a) and (b)', 'SELECT MIN(salary) AS min_salary, AVG(salary) AS avg_salary FROM employee;', [['min_salary', 'avg_salary'], ['30000', '43000']]], ['(c)', 'SELECT district, MIN(salary) AS min_salary, AVG(salary) AS avg_salary\nFROM employee\nGROUP BY district\nORDER BY district;', [['district', 'min_salary', 'avg_salary'], ['null', '35000', '35000'], ['Dhaka', '50000', '50000'], ['Khulna', '30000', '35000'], ['Rajshahi', '60000', '60000']]], ['(d)', 'SELECT emp_name, district FROM employee WHERE district IS NOT NULL;', [['emp_name', 'district'], ['Rahim', 'Khulna'], ['Karim', 'Dhaka'], ['Salma', 'Khulna'], ['Nila', 'Rajshahi']]], ['(e)', 'SELECT district, AVG(salary) AS avg_salary\nFROM employee\nGROUP BY district\nHAVING AVG(salary) > 40000\nORDER BY district;', [['district', 'avg_salary'], ['Dhaka', '50000'], ['Rajshahi', '60000']]]], end: 'In the Django ORM, (d) is `Employee.objects.filter(district__isnull=False)`.' }),
    W(5, 'For Employees(EmpID, Name, Department, Salary), write a query to find the employees who earn more than the average salary of their own department.', 'নিজের বিভাগের গড়ের চেয়ে বেশি বেতন কারা পায়?',
      'The average must be taken **for each department**, so a correlated subquery compares every employee with the average of the same department.',
      'পুরো অফিসের গড় নয়, নিজের বিভাগের গড়। ভেতরের কুয়েরির `WHERE d.Department = e.Department` লাইনটাই সব।',
      { u: NET, sql: `CREATE TABLE Employees (EmpID INT PRIMARY KEY, Name TEXT, Department TEXT, Salary INT);
INSERT INTO Employees VALUES (1, 'Arif', 'IT', 60000), (2, 'Bina', 'IT', 40000),
  (3, 'Choton', 'HR', 35000), (4, 'Dola', 'HR', 45000), (5, 'Emon', 'HR', 40000);
SELECT e.Name, e.Department, e.Salary
FROM Employees e
WHERE e.Salary > (SELECT AVG(d.Salary) FROM Employees d WHERE d.Department = e.Department)
ORDER BY e.EmpID;`, rs: [['Name', 'Department', 'Salary'], ['Arif', 'IT', '60000'], ['Dola', 'HR', '45000']], end: 'Another way is `AVG(Salary) OVER (PARTITION BY Department)` in a subquery. It reads the table once.' }),
    W(5, 'For employee(employee_name, street, city), works(employee_name, company_name, salary) and company(company_name, city), write SQL to find: (i) employees who live in Dhaka (ii) employees who earn more than 100,000 (iii) employees who live in Dhaka and earn less than 100,000.', 'তিনটি কুয়েরি: ঢাকায় থাকে; বেতন এক লাখের বেশি; ঢাকায় থাকে আর বেতন এক লাখের কম।',
      'Use one table when all the columns are in it. Only (iii) needs a join, because the city is in `employee` and the salary is in `works`.',
      'আগে দেখো কোন কলাম কোন টেবিলে। একটাতেই সব পেলে JOIN করার দরকার নেই।',
      { u: PSC, setup: `CREATE TABLE employee (employee_name TEXT PRIMARY KEY, street TEXT, city TEXT);
CREATE TABLE works (employee_name TEXT, company_name TEXT, salary INT);
INSERT INTO employee VALUES ('Anika', 'Road 5', 'Dhaka'),
  ('Babul', 'Road 9', 'Dhaka'), ('Champa', 'Sadar', 'Khulna');
INSERT INTO works VALUES ('Anika', 'ABC Ltd', 120000), ('Babul', 'XYZ Ltd', 80000),
  ('Champa', 'ABC Ltd', 150000);`, qs: [['(i)', "SELECT employee_name FROM employee WHERE city = 'Dhaka';", [['employee_name'], ['Anika'], ['Babul']]], ['(ii)', 'SELECT employee_name FROM works WHERE salary > 100000 ORDER BY employee_name;', [['employee_name'], ['Anika'], ['Champa']]], ['(iii)', "SELECT e.employee_name\nFROM employee e JOIN works w ON w.employee_name = e.employee_name\nWHERE e.city = 'Dhaka' AND w.salary < 100000;", [['employee_name'], ['Babul']]]] }),
    W(5, "Write the SQL for the relational algebra expression π s.name, s.id (σ d.name = 'ECE' (Student s ⋈ s.dept_id = d.dept_id Department d)).", 'এই relational algebra-র সমান SQL লেখো।',
      'Read it from the inside out: ⋈ becomes `JOIN … ON`, σ becomes `WHERE`, and π becomes the column list of `SELECT`.',
      'σ = কোন **সারি**, π = কোন **কলাম**। SQL-এ SELECT শব্দটা আসলে π, σ নয়; এখানেই সবাই গুলিয়ে ফেলে।',
      { u: MSC, sql: `CREATE TABLE Department (dept_id INT PRIMARY KEY, name TEXT);
CREATE TABLE Student (id INT PRIMARY KEY, name TEXT,
  dept_id INT REFERENCES Department(dept_id));
INSERT INTO Department VALUES (1, 'CSE'), (2, 'ECE');
INSERT INTO Student VALUES (11, 'Tania', 2), (12, 'Uzzal', 1), (13, 'Vabna', 2);
SELECT DISTINCT s.name, s.id
FROM Student s
JOIN Department d ON s.dept_id = d.dept_id
WHERE d.name = 'ECE'
ORDER BY s.id;`, rs: [['name', 'id'], ['Tania', '11'], ['Vabna', '13']], end: 'Relational algebra works on sets, so `DISTINCT` matches it exactly. Here it changes nothing, because id is a key.' }),
    W(10, 'A student can enrol in many courses and a course can have many students. Draw the ER diagram, give the keys and cardinality, convert it to tables and explain why an Enrolment table is needed.', 'Student–Course many-to-many: ER diagram, key, টেবিল; Enrolment কেন দরকার?',
      'The relationship is **many-to-many (M : N)**. A column can hold one value, so neither table can keep a list of the other. The relationship becomes its own table, `enrolment`, whose primary key is made of the two foreign keys.',
      'হাজিরা খাতা: কে (student) কোন ক্লাসে (course), এক সারিতে এক জোড়া। ফল বা তারিখও ওই জোড়ার, ছাত্রেরও না, কোর্সেরও না।',
      { u: MSC, fig: FLOW(760, 150, { S: [95, 75, 'STUDENT\nstudent_id (PK)\nname', 'good'], E: [380, 75, 'ENROLMENT\nstudent_id, course_id (PK)\ngrade', 'cur'], C: [665, 75, 'COURSE\ncourse_id (PK)\ntitle, credit', 'good'] }, [['S', 'E', '1 : N', ''], ['E', 'C', 'N : 1', '']]),
        figcap: { bn: 'Chen রীতিতে আঁকলে মাঝে "Enrols" হীরক আকৃতি, দুই পাশে M ও N', en: 'In Chen notation, draw a diamond "Enrols" in the middle with M and N on its sides' },
        sql: `CREATE TABLE student (student_id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE course (course_id TEXT PRIMARY KEY, title TEXT NOT NULL, credit REAL);
CREATE TABLE enrolment (
  student_id INTEGER REFERENCES student(student_id),
  course_id TEXT REFERENCES course(course_id),
  grade TEXT,
  PRIMARY KEY (student_id, course_id));
INSERT INTO student VALUES (1, 'Mim'), (2, 'Nayeem');
INSERT INTO course VALUES ('CSE101', 'Programming', 3), ('CSE203', 'Database', 3);
INSERT INTO enrolment VALUES (1, 'CSE101', 'A'), (1, 'CSE203', 'A-'),
  (2, 'CSE101', 'B+');
SELECT s.name, c.title, e.grade
FROM enrolment e
JOIN student s ON s.student_id = e.student_id
JOIN course c ON c.course_id = e.course_id
ORDER BY s.student_id, c.course_id;`, rs: [['name', 'title', 'grade'], ['Mim', 'Programming', 'A'], ['Mim', 'Database', 'A-'], ['Nayeem', 'Programming', 'B+']], end: 'A **one-to-many** relationship needs no extra table. If each employee belongs to one department, put the foreign key on the **many** side: employee(emp_id, name, dept_id).' }),
    W(5, 'A course can be part of many programs, but a program contains only one course. Draw the ER diagram for Course(c_id, c_name, total_credit) and Program(prog_no, prog_name) and write the tables with keys.', 'এক course অনেক program-এ, কিন্তু এক program-এ একটাই course। ER আর টেবিল লেখো।',
      'The relationship is **one-to-many** from Course to Program. The foreign key goes to the **many** side, so `c_id` is a column of `program`.',
      'কার পকেটে কার ঠিকানা? যার **একটাই** সঙ্গী, তার পকেটে। Program-এর course একটাই, তাই ঠিকানা (FK) program-এ।',
      { u: MSC, fig: FLOW(520, 130, { C: [110, 65, 'COURSE\nc_id (PK)\nc_name, total_credit', 'good'], P: [400, 65, 'PROGRAM\nprog_no (PK)\nprog_name, c_id (FK)', 'cur'] }, [['C', 'P', '1 : N', '']]),
        sql: `CREATE TABLE course (c_id TEXT PRIMARY KEY, c_name TEXT NOT NULL, total_credit REAL);
CREATE TABLE program (prog_no INTEGER PRIMARY KEY, prog_name TEXT NOT NULL,
  c_id TEXT NOT NULL REFERENCES course(c_id));
INSERT INTO course VALUES ('C1', 'Python', 3), ('C2', 'Statistics', 2);
INSERT INTO program VALUES (1, 'Data Science', 'C1'), (2, 'Web Development', 'C1'),
  (3, 'Research Methods', 'C2');
SELECT c.c_name, COUNT(*) AS programs
FROM course c JOIN program p ON p.c_id = c.c_id
GROUP BY c.c_id
ORDER BY c.c_id;`, rs: [['c_name', 'programs'], ['Python', '2'], ['Statistics', '1']], end: '`NOT NULL` on the foreign key means that every program must have its course (total participation).' }),
    W(5, 'Draw an ER diagram for a library in which a library has many books and each book can have many copies.', 'লাইব্রেরি, বই, বইয়ের কপি: ER diagram আঁকো।',
      'Keep **Book** (the title) apart from **Copy** (the object on the shelf). Title and author are stored once for each ISBN, while the shelf and status belong to each copy.',
      '"Database System Concepts" একটাই বই, কিন্তু তাকে পাঁচ কপি। ধার দেওয়া হয় **কপি**, বইয়ের নাম নয়।',
      { u: PSC, fig: FLOW(660, 150, { L: [95, 75, 'LIBRARY\nlibrary_id (PK)\nname, location', 'good'], B: [330, 75, 'BOOK\nisbn (PK)\ntitle, author\nlibrary_id (FK)', 'cur'], C: [565, 75, 'COPY\ncopy_id (PK)\nisbn (FK)\nrack, status', 'key'] }, [['L', 'B', '1 : N', ''], ['B', 'C', '1 : N', '']]),
        ls: ['library(library_id, name, location)', 'book(isbn, title, author, category, library_id → library)', 'copy(copy_id, isbn → book, rack_no, status)'], end: 'Copy can be drawn as a weak entity with the key (isbn, copy_no). If several libraries hold the same title, put library_id in `copy` instead. A lending system adds Member and Loan(copy_id, member_id, issue_date, return_date).' }),
    W(5, 'Explain the ACID properties with a bank transfer. Write a constraint so that the balance of a savings account can never be below zero.', 'টাকা পাঠানো দিয়ে ACID বোঝাও; balance যেন শূন্যের নিচে না নামে, সেই constraint লেখো।',
      'A transfer of 500 from A to B has two updates. ACID makes the two behave as one safe step.',
      '**Consistency** মানে শুরুতে নিয়ম মানা থাকলে শেষেও থাকবে: মোট টাকা একই, কেউ ঋণাত্মক নয়।',
      { u: [AP, AME].join(', '), tb: [['Property', 'In the transfer', 'How the DBMS does it'], ['Atomicity', 'Both updates happen or neither', 'Undo log, ROLLBACK'], ['Consistency', 'All rules hold before and after; the total does not change', 'Constraints, with correct program logic'], ['Isolation', 'Others do not see the money missing in the middle', 'Locks or multiversion control'], ['Durability', 'After COMMIT it survives a power failure', 'Redo log on disk']],
        sql: `CREATE TABLE Savings_Accounts (
  account_no INTEGER PRIMARY KEY,
  current_balance DECIMAL(12,2) NOT NULL,
  CONSTRAINT chk_balance CHECK (current_balance >= 0));
INSERT INTO Savings_Accounts VALUES (1, 800), (2, 100);
BEGIN;
UPDATE Savings_Accounts SET current_balance = current_balance - 500 WHERE account_no = 1;
UPDATE Savings_Accounts SET current_balance = current_balance + 500 WHERE account_no = 2;
COMMIT;
SELECT account_no, current_balance FROM Savings_Accounts ORDER BY account_no;`, rs: [['account_no', 'current_balance'], ['1', '300'], ['2', '600']], end: 'A second transfer of 500 from account 1 would break the CHECK, so the update is refused and the transaction is rolled back.' }),
    W(10, "Write SQL for: (1) employees whose names start with 'A' or 'B' and who earn more than 50,000 (2) the three most expensive products in Electronics (3) the names of customers with an order, with the order ID and product ID (4) the total sales amount of each product (5) the number of Fiction books published after 1950.", 'LIKE, LIMIT, JOIN, SUM, COUNT: পাঁচটা ছোট কুয়েরি।',
      'These cover the five patterns that written exams use most: pattern matching, top-N, join, group total and a conditional count.',
      '(1)-এ বন্ধনী না দিলে ভুল হবে: AND আগে কাজ করে, তাই `A% OR B% AND salary` মানে "A-র সবাই, বেতন যাই হোক"। "A **and** B" লেখা থাকলেও এক নাম দুই অক্ষর দিয়ে শুরু হয় না, তাই OR।',
      { setup: `CREATE TABLE Employee (EID INT, Name TEXT, Department TEXT, Salary INT);
CREATE TABLE Product (P_ID INT, ProductName TEXT, Category TEXT, Price INT);
CREATE TABLE Customer (C_ID INT, CustomerName TEXT, City TEXT);
CREATE TABLE Orders (O_ID INT, C_ID INT, P_ID INT, OrderDate TEXT);
CREATE TABLE Sale (S_ID INT, P_ID INT, SaleDate TEXT, Amount INT);
CREATE TABLE Book (B_ID INT, Title TEXT, Author TEXT, Genre TEXT, Year INT);
INSERT INTO Employee VALUES (1, 'Asif', 'IT', 60000), (2, 'Bithi', 'HR', 55000),
  (3, 'Akash', 'IT', 45000), (4, 'Rumi', 'HR', 70000);
INSERT INTO Product VALUES (1, 'Laptop', 'Electronics', 90000),
  (2, 'Phone', 'Electronics', 40000), (3, 'TV', 'Electronics', 60000),
  (4, 'Fan', 'Electronics', 4000), (5, 'Chair', 'Furniture', 95000);
INSERT INTO Customer VALUES (1, 'Jui', 'Dhaka'), (2, 'Kamal', 'Khulna'),
  (3, 'Liza', 'Sylhet');
INSERT INTO Orders VALUES (501, 1, 2, '2026-01-05'), (502, 2, 1, '2026-01-09');
INSERT INTO Sale VALUES (1, 1, '2026-01-09', 90000), (2, 2, '2026-01-05', 40000),
  (3, 2, '2026-02-01', 38000);
INSERT INTO Book VALUES (1, 'Book A', 'X', 'Fiction', 1949),
  (2, 'Book B', 'Y', 'Fiction', 1961), (3, 'Book C', 'Z', 'Fiction', 1998),
  (4, 'Book D', 'Z', 'Science', 2001);`, qs: [['(1)', "SELECT Name, Salary FROM Employee\nWHERE (Name LIKE 'A%' OR Name LIKE 'B%') AND Salary > 50000;", [['Name', 'Salary'], ['Asif', '60000'], ['Bithi', '55000']]], ['(2)', "SELECT ProductName, Price FROM Product\nWHERE Category = 'Electronics'\nORDER BY Price DESC\nLIMIT 3;", [['ProductName', 'Price'], ['Laptop', '90000'], ['TV', '60000'], ['Phone', '40000']]], ['(3)', 'SELECT c.CustomerName, o.O_ID, o.P_ID\nFROM Customer c JOIN Orders o ON o.C_ID = c.C_ID\nORDER BY o.O_ID;', [['CustomerName', 'O_ID', 'P_ID'], ['Jui', '501', '2'], ['Kamal', '502', '1']]], ['(4)', 'SELECT p.ProductName, SUM(s.Amount) AS total\nFROM Sale s JOIN Product p ON p.P_ID = s.P_ID\nGROUP BY p.P_ID, p.ProductName\nORDER BY p.P_ID;', [['ProductName', 'total'], ['Laptop', '90000'], ['Phone', '78000']]], ['(5)', "SELECT COUNT(*) AS total FROM Book\nWHERE Genre = 'Fiction' AND Year > 1950;", [['total'], ['2']]]], end: 'In (2), SQL Server uses `SELECT TOP 3` and Oracle uses `FETCH FIRST 3 ROWS ONLY`. `ORDER` is a reserved word, so the table is named `Orders` here.' })
  );
  tag('db', 'written', 'What is SQL injection', AP);
  tag('db', 'viva', 'What is the third normal form', PSC);
  tag('db', 'viva', 'What are the ACID properties', AP);

  // ═══════════ Software engineering ═══════════
  of('se').written.push(
    W(5, 'A web application has 120,000 users, of whom 20% are active in the busy hours. Each active user makes 5 requests a minute. An application server handles 800 requests per second, each request makes 2 database queries, and a database server handles 1,000 queries per second. How many servers of each type are needed?', 'কয়টা application server আর database server লাগবে?',
      'At least **3 application servers** and **4 database servers**.',
      'একক বদলাতে ভুলো না: মিনিটের হিসাবকে 60 দিয়ে ভাগ করে সেকেন্ডে আনো। আর 2.5 সার্ভার হয় না, তাই **ওপরের দিকে** পূর্ণ সংখ্যা।',
      { u: AP, ls: ['Active users = 120,000 × 0.20 = 24,000.', 'Requests = 24,000 × 5 / 60 = 2,000 per second.', 'Application servers = ⌈2,000 / 800⌉ = ⌈2.5⌉ = 3.', 'Queries = 2,000 × 2 = 4,000 per second.', 'Database servers = ⌈4,000 / 1,000⌉ = 4.'], end: 'This is the minimum with no spare capacity. The four database servers would be 100% busy, so in practice add at least one of each type (N + 1), and use a cache to reduce the queries.' })
  );

  // ═══════════ AI ═══════════
  of('ai').map.push('NLP, LLM, RAG, agentic AI, MCP');
  of('ai').written.push(
    W(10, 'What is generative AI? Explain how a large language model works, with its applications and challenges.', 'Generative AI কী? LLM কীভাবে কাজ করে?',
      '**Generative AI** makes new content (text, images, sound, code) that resembles its training data. A **large language model (LLM)** is a neural network, usually a **transformer**, trained on very large amounts of text to predict the next token.',
      'ফোনের কিবোর্ডের "পরের শব্দ" সাজেশন, কিন্তু কোটি কোটি বই পড়া। সে **সত্য** খোঁজে না, **মানানসই পরের শব্দ** খোঁজে। তাই আত্মবিশ্বাসের সাথে ভুলও বলে (hallucination)।',
      { u: AP, ls: ['**Tokens:** the text is cut into tokens, and each becomes a vector (embedding) with its position.', '**Self-attention:** each token looks at the others to find which ones matter. In "the bank of the river", "river" changes the meaning of "bank".', '**Pre-training:** the model predicts the next token over a huge text collection and adjusts its weights.', '**Fine-tuning:** it is trained further to follow instructions, with examples and human feedback (RLHF).', '**Generation:** it gives a probability for every possible next token, chooses one, adds it to the text and repeats.'],
        tb: [['Applications', 'Challenges'], ['Writing, translation and summaries', 'Hallucination: false statements that sound sure'], ['Programming help', 'Bias from the training data'], ['Chatbots and customer service', 'Privacy and copyright'], ['Teaching and question answering', 'Cost and energy'], ['Searching documents', 'Misuse: fraud, false news and cheating']] }),
    W(10, 'What is Retrieval-Augmented Generation (RAG)? Explain its steps, the role of the vector database and how it improves the answers of an LLM.', 'RAG কী? ধাপ, vector database-এর কাজ, আর উত্তর কেন ভালো হয়?',
      '**RAG** first **retrieves** passages related to the question from a chosen collection of documents and then gives them to the LLM together with the question. The model answers from this text and not only from its memory.',
      'বই বন্ধ করে পরীক্ষা, নাকি **open book**। RAG হলো open book: আগে ঠিক পাতাটা খুঁজে সামনে রাখো, তারপর লেখো।',
      { u: AP, fig: FLOW(680, 230, { D: [80, 50, 'Documents'], K: [240, 50, 'Chunks +\nembeddings'], V: [420, 50, 'Vector\ndatabase', 'key'], Q: [80, 175, 'Question', 'good'], E: [240, 175, 'Embedding'], L: [420, 175, 'LLM: question\n+ top passages', 'cur'], A: [600, 175, 'Answer with\nsources', 'good'] }, [['D', 'K'], ['K', 'V'], ['Q', 'E'], ['E', 'V', 'search'], ['V', 'L', 'top k'], ['L', 'A']]),
        ls: ['**Collect and clean** the documents.', '**Chunk** them into passages of a few hundred words, with a small overlap.', '**Embed** each chunk: a model turns it into a vector, so that similar meanings lie close together.', '**Store** the vectors in a vector database.', '**Retrieve:** embed the question and find the k nearest chunks, often by cosine similarity. A reranker can improve the order.', '**Generate:** put the chunks and the question in the prompt and ask for an answer with sources.', '**Evaluate** both parts: was the right passage found, and does the answer follow from it?'], end: 'The **vector database** (for example FAISS, Milvus or pgvector) finds near neighbours among millions of vectors quickly with an index such as HNSW. RAG gives fewer hallucinations, newer and private information, and sources that can be checked, without training the model again. If the retrieval is poor, the answer is poor too.' }),
    W(10, 'What is an agentic AI system? How does it differ from a chatbot? Explain the Model Context Protocol, the agent harness, and two risks with their controls.', 'Agentic AI কী, chatbot-এর সাথে পার্থক্য, MCP, harness, আর দুটো ঝুঁকি ও প্রতিকার লেখো।',
      'An **agentic AI** system is given a goal, and it plans steps, uses tools, looks at the results and continues until the goal is reached. A chatbot answers one message at a time.',
      'Chatbot = পরামর্শদাতা, মুখে বলে। Agent = সহকারী, নিজে টিকিট কেটে আনে। হাত আছে, তাই ভুলের দামও বেশি।',
      { u: [AP, MSC].join(', '), tb: [['', 'Traditional chatbot', 'Agentic AI'], ['Input', 'A question', 'A goal'], ['Work', 'One answer', 'A loop: plan, act, observe, repeat'], ['Tools', 'None or few', 'Search, code, files, databases, APIs'], ['Memory', 'The conversation', 'The conversation, files and notes'], ['Control', 'The user at each step', 'Works alone inside limits'], ['Example', 'FAQ bot', 'An assistant that finds a bug, edits the code and runs the tests']],
        ls: ['**Model Context Protocol (MCP)** is an open standard that connects AI applications to outside systems. An MCP **server** offers tools, resources and prompts; a **client** in the application uses them. One connector then works with many applications, as USB does for devices.', '**Agent harness** is the software around the model. It runs the loop, calls the tools, manages the context and memory, asks for permission, sets limits and keeps logs.', '**Risk 1, prompt injection:** a web page or an email contains hidden instructions that the agent follows. Control: treat outside text as data, separate it from instructions, limit the tools, and ask a person before sensitive actions.', '**Risk 2, harmful or wrong actions:** deleting data or paying the wrong person. Control: least privilege, a sandbox, limits on money and steps, human approval for actions that cannot be undone, and logs with a way to roll back.'] }),
    W(5, 'What is natural language processing? Discuss its main techniques and applications.', 'NLP কী? কৌশল ও ব্যবহার লেখো।',
      '**NLP** is the part of AI that lets computers understand and produce human language. It is hard because language is ambiguous: "I saw a man with a telescope" has two meanings.',
      'বাংলায় উদাহরণ দাও: "মাথা" মানে শরীরের অংশ, আবার "গ্রামের মাথা"। মেশিনকে প্রসঙ্গ দেখে বুঝতে হয়।',
      { u: AP, tb: [['Technique', 'What it does', 'Example'], ['Tokenisation', 'Cuts text into words or parts', '"I read books" → I, read, books'], ['Stop-word removal', 'Drops very common words', 'the, is, of'], ['Stemming / lemmatisation', 'Finds the base form', 'studies → studi / study'], ['POS tagging', 'Finds the part of speech', 'read → verb'], ['Named entity recognition', 'Finds names and places', 'Dhaka → place'], ['TF-IDF, embeddings', 'Turn text into numbers', 'king is near queen'], ['Transformers', 'Use the context of the whole sentence', 'BERT, GPT']], end: 'Applications: translation, chatbots, sentiment analysis, speech assistants, spam filtering, summarising and searching documents. For Bangla, the challenges are fewer data sets, many verb forms, and text written in English letters.' }),
    W(5, 'A classifier gives TP = 560, TN = 330, FP = 60 and FN = 50. Find the accuracy, precision, recall and F1 score.', 'Accuracy, precision, recall, F1 বের করো।',
      'Total = 560 + 330 + 60 + 50 = 1000.',
      'F1 সরাসরি বের করো: `2TP / (2TP + FP + FN)`। আগে precision আর recall গোল করে নিলে শেষ অঙ্কে 0.9105 আসে, আসল মান **0.9106**।',
      { u: PSC, tb: [['Measure', 'Formula', 'Calculation', 'Value'], ['Accuracy', '(TP + TN) / total', '890 / 1000', '0.89'], ['Precision', 'TP / (TP + FP)', '560 / 620', '0.9032'], ['Recall', 'TP / (TP + FN)', '560 / 610', '0.9180'], ['F1', '2TP / (2TP + FP + FN)', '1120 / 1230', '0.9106']] }),
    W(5, 'What is an activation function in a deep neural network? Why is it needed? Compare the common ones.', 'Activation function কী, কেন লাগে? তুলনা করো।',
      'It is the function applied to the weighted sum of a neuron, a = f(wx + b). It must be **non-linear**. Without it, many layers are equal to one linear layer, because W₂(W₁x) = (W₂W₁)x, and XOR cannot be learnt.',
      'সোজা রেখা যতবারই জোড়ো, সোজাই থাকে। বাঁকানোর জন্য মাঝে একটা মোচড় লাগে, সেটাই activation।',
      { u: PSC, tb: [['Function', 'Formula', 'Range', 'Use and weakness'], ['Sigmoid', '1 / (1 + e⁻ˣ)', '(0, 1)', 'Binary output; vanishing gradient'], ['Tanh', '(eˣ − e⁻ˣ) / (eˣ + e⁻ˣ)', '(−1, 1)', 'Centred on zero; still vanishes'], ['ReLU', 'max(0, x)', '[0, ∞)', 'Usual for hidden layers; some neurons may die'], ['Leaky ReLU', 'x, or 0.01x if x < 0', '(−∞, ∞)', 'Keeps a small gradient'], ['Softmax', 'eˣⁱ / Σ eˣʲ', '(0, 1), sum 1', 'Output of a multi-class network']] })
  );
  tag('ai', 'written', 'What are underfitting, overfitting', MSC);
  tag('ai', 'written', 'Differentiate between supervised', PSC);

  // ═══════════ Compiler ═══════════
  of('comp').written.push(
    W(5, 'Differentiate between a compiler, an interpreter and an assembler.', 'Compiler, interpreter ও assembler-এর পার্থক্য লেখো।',
      'All three translate programs. A **compiler** translates a whole high-level program before it runs, an **interpreter** translates and runs it piece by piece, and an **assembler** translates assembly language into machine code.',
      'পুরো বই অনুবাদ করে হাতে দেওয়া, পাশে বসে লাইন ধরে বলে দেওয়া, আর সংক্ষিপ্ত সাংকেতিক লেখাকে পুরো করে লেখা।',
      { u: AP, tb: [['', 'Compiler', 'Interpreter', 'Assembler'], ['Input', 'High-level language', 'High-level language', 'Assembly language'], ['Output', 'Machine code or bytecode', 'No separate program', 'Machine code (object file)'], ['Translation', 'Whole program first', 'While running', 'Almost one line to one instruction'], ['Speed of running', 'Fast', 'Slower', 'Fast'], ['Errors', 'Reported together, before running', 'Reported when that line is reached', 'Reported before running'], ['Example', 'GCC for C', 'Python, shell', 'NASM, MASM']], end: 'Java uses both ideas: javac compiles to bytecode, and the JVM interprets it and compiles the busy parts to machine code (JIT).' })
  );

  // ═══════════ 🔬 গবেষণা ও পরিসংখ্যান ═══════════
  before('gk', { id: 'rs', icon: '🔬', title: { bn: 'গবেষণা পদ্ধতি ও পরিসংখ্যান', en: 'Research Methods and Statistics' }, map: ['DOI, ISSN', 'Impact Factor, CiteScore, h-index', 'Hypothesis test, p-value', 't-test, ANOVA, chi-square', 'Correlation, regression', 'Research process and ethics'],
    written: [
      W(5, 'What is a DOI? Explain its structure and why it is better than a web address in a reference. How does it differ from an ISSN and an ISBN?', 'DOI কী, কীভাবে গঠিত, URL-এর চেয়ে ভালো কেন? ISSN, ISBN-এর সাথে পার্থক্য?',
        'A **Digital Object Identifier** is a permanent name for a digital object such as an article or a data set. In `10.1000/xyz123`, the prefix `10.1000` identifies the publisher that registered it and the suffix `xyz123` identifies the object. It is opened as `https://doi.org/10.1000/xyz123`.',
        'URL হলো বাসার ঠিকানা, বাসা বদলালে অচল। DOI হলো NID নম্বর, মানুষ যেখানেই যাক একই থাকে।',
        { u: 'BAU', tb: [['', 'DOI', 'ISSN', 'ISBN'], ['Identifies', 'One article, data set or chapter', 'A whole journal or series', 'One edition of a book'], ['Form', '10.prefix/suffix', '8 digits: 1234-5679', '13 digits: 978-…'], ['Changes?', 'Never; only its link is updated', 'Stays with the journal title', 'New edition, new ISBN']], end: 'A web page may move, which breaks the URL. When an article moves, the publisher updates the DOI record and the DOI still works. Crossref and DataCite are two agencies that register DOIs.' }),
      W(10, 'Define the Impact Factor and CiteScore and calculate each. In 2025 a journal received 600 citations to the 200 items it published in 2023–2024. From 2022 to 2025 it published 600 documents, which received 2,400 citations in those four years. What are the limits of such measures?', 'Impact Factor ও CiteScore-এর সংজ্ঞা ও হিসাব; সীমাবদ্ধতা কী?',
        'Both are the average number of citations for each document of a **journal**. They use different databases and different years. Impact Factor 2025 = 600 / 200 = **3.0**. CiteScore 2025 = 2,400 / 600 = **4.0**.',
        'IF = **২ বছর**, Clarivate। CiteScore = **৪ বছর**, Scopus। দুটোই জার্নালের গড়, কোনো এক লেখার নম্বর নয়। ক্লাসের গড় ৮০ মানে তুমি ৮০ পেয়েছ, তা নয়।',
        { u: 'BAU', tb: [['', 'Impact Factor (JIF)', 'CiteScore'], ['Published by', 'Clarivate (Journal Citation Reports)', 'Elsevier (Scopus)'], ['Years', 'Citations in year Y to items of Y − 1 and Y − 2', 'Citations in Y − 3 to Y to documents of the same four years'], ['Divided by', 'Citable items: articles and reviews', 'Articles, reviews, conference papers, data papers and book chapters'], ['Access', 'Needs a subscription for full data', 'Free'], ['In this example', '600 / 200 = 3.0', '2,400 / 600 = 4.0']],
          ls: ['Subjects cite differently, so a value of 3 is high in mathematics and ordinary in medicine. Compare quartiles or SNIP between subjects.', 'A few articles receive most of the citations, so the average does not describe a typical article.', 'Journals can influence it with many reviews or self-citations.', 'It does not measure the quality of one article or one researcher (see the DORA declaration).'], end: 'Other measures: **SJR** gives more weight to citations from important journals, **SNIP** corrects for the subject, and the **h-index** is for an author.' }),
      W(10, 'What is hypothesis testing? Write its steps. A supplier says that a battery lasts 50 hours on average. A sample of 16 has mean 53 and standard deviation 6. Test the claim at the 5% level.', 'Hypothesis test কী? ধাপগুলো লেখো, আর battery-র দাবি 5% স্তরে যাচাই করো।',
        'Hypothesis testing uses a sample to decide whether there is enough evidence against a statement about a population. Here t = 2.0 is smaller than 2.131, so we **do not reject** the claim of 50 hours.',
        'আদালতের মতো: **নির্দোষ ধরে** শুরু (H₀), প্রমাণ যথেষ্ট হলে তবেই দোষী। প্রমাণ কম মানে নির্দোষ প্রমাণিত নয়, শুধু "প্রমাণ যথেষ্ট নয়"। তাই কখনো লিখবে না "H₀ accepted", লিখবে **"fail to reject H₀"**।',
        { ls: ['**Hypotheses:** H₀: μ = 50 (no difference). H₁: μ ≠ 50 (two-sided).', '**Significance level:** α = 0.05.', '**Test:** σ is unknown and n is small, so use the one-sample t-test with n − 1 = 15 degrees of freedom. The data should be roughly normal.', '**Statistic:** t = (x̄ − μ₀) / (s/√n) = (53 − 50) / (6/4) = 2.0.', '**Compare:** the critical value is t(0.025, 15) = 2.131, and |2.0| < 2.131. The p-value is about 0.064 > 0.05.', '**Conclusion:** we fail to reject H₀. The sample does not give enough evidence that the mean differs from 50 hours.'],
          tb: [['', 'H₀ is true', 'H₀ is false'], ['Reject H₀', 'Type I error (α)', 'Correct: power = 1 − β'], ['Fail to reject H₀', 'Correct', 'Type II error (β)']], end: 'The 95% confidence interval says the same: 53 ± 2.131 × 1.5 = (49.8, 56.2), which contains 50. A larger sample would increase the power of the test.' }),
      W(5, 'What is a p-value? How is it used, and what are the common mistakes about it?', 'p-value কী? কীভাবে ব্যবহার হয়, কী ভুল হয়?',
        'The **p-value** is the probability of getting a result at least as extreme as the one observed, **if the null hypothesis is true**. If p ≤ α (usually 0.05), we reject H₀; otherwise we fail to reject it.',
        'কয়েনটা ঠিক আছে ধরে নাও। ১০ বারে ১০ বারই head এলে ভাববে "ঠিক কয়েনে এটা তো হাজারে একবার হয়!" সেই "হাজারে একবার"-টাই p-value। ছোট p মানে H₀-র সাথে ডেটা মানাচ্ছে না।',
        { tb: [['Wrong statement', 'Correct statement'], ['p = 0.03 means that H₀ has a 3% chance of being true', 'If H₀ is true, data this extreme appear 3% of the time'], ['p > 0.05 proves that there is no effect', 'There is not enough evidence; the sample may be small'], ['A small p means a large effect', 'With a big sample even a tiny effect gives a small p, so report the effect size'], ['0.049 and 0.051 are very different', 'They give almost the same evidence']], end: 'Example: ten heads in ten tosses of a fair coin has a two-sided p-value of 2 × (1/2)¹⁰ ≈ 0.002, so we reject "the coin is fair". Testing many hypotheses and reporting only the small p-values is called p-hacking.' }),
      W(10, 'What is one-way ANOVA? Three teaching methods gave these marks: A: 20, 22, 24; B: 28, 30, 32; C: 24, 26, 28. Test at the 5% level whether the means differ.', 'One-way ANOVA কী? তিন পদ্ধতির গড় আলাদা কি না, 5% স্তরে যাচাই করো।',
        '**One-way ANOVA** tests whether the means of three or more groups, divided by **one factor**, are equal. It compares the variation **between** the groups with the variation **within** them: F = MS(between) / MS(within). Here F = 12 > 5.14, so the means are not all equal.',
        'তিন ক্লাসের গড়ের ফারাক কি ক্লাসের ভেতরের স্বাভাবিক ওঠানামার চেয়ে অনেক বেশি? F হলো সেই অনুপাত। ১-এর কাছে হলে ফারাকটা কাকতালীয়, অনেক বড় হলে আসল।',
        { ls: ['H₀: μA = μB = μC. H₁: at least one mean is different.', 'Means: A = 22, B = 30, C = 26. Grand mean = 26.', 'SS(between) = 3[(22 − 26)² + (30 − 26)² + (26 − 26)²] = 3 × 32 = 96.', 'SS(within) = (4 + 0 + 4) × 3 = 24.', 'Degrees of freedom: k − 1 = 2 and N − k = 9 − 3 = 6.', 'F(0.05; 2, 6) = 5.14 and the p-value is 0.008, so reject H₀.'],
          tb: [['Source', 'SS', 'df', 'MS', 'F'], ['Between groups', '96', '2', '48', '12'], ['Within groups (error)', '24', '6', '4', ''], ['Total', '120', '8', '', '']], end: 'ANOVA says that some means differ, but not which ones; a post-hoc test such as **Tukey\'s HSD** finds the pairs. Assumptions: independent observations, normal errors and equal variances. Three separate t-tests are not used, because the chance of a false alarm grows to 1 − 0.95³ ≈ 14%.' }),
      W(10, 'What is two-way ANOVA? A crop was grown with two fertilisers and two irrigation levels, two plots each. Yields: F1 and low: 10, 12; F1 and high: 14, 16; F2 and low: 16, 18; F2 and high: 28, 30. Make the ANOVA table and explain the interaction.', 'Two-way ANOVA কী? সার আর সেচের প্রভাব ও interaction বের করো।',
        '**Two-way ANOVA** studies **two factors** at once. It answers three questions: does factor A matter, does factor B matter, and does the effect of one depend on the other (the **interaction**)? Here all three are significant at the 5% level.',
        'চিনি আর দুধ আলাদা আলাদা চায়ের স্বাদ বদলায়, আবার দুটো একসাথে পড়লে বাড়তি কিছু হয়। ওই "একসাথে" অংশটাই interaction। এখানে F1-এ সেচ বাড়ালে +4, কিন্তু F2-তে **+12**।',
        { tb: [['Source', 'SS', 'df', 'MS', 'F', 'p'], ['Fertiliser (A)', '200', '1', '200', '100', '0.0006'], ['Irrigation (B)', '128', '1', '128', '64', '0.0013'], ['Interaction (A × B)', '32', '1', '32', '16', '0.016'], ['Error', '8', '4', '2', '', ''], ['Total', '368', '7', '', '', '']],
          ls: ['Cell means: F1 low 11, F1 high 15, F2 low 17, F2 high 29. Grand mean 18.', 'Row means (fertiliser): 13 and 23. SS(A) = 4[(13 − 18)² + (23 − 18)²] = 200.', 'Column means (irrigation): 14 and 22. SS(B) = 4[(14 − 18)² + (22 − 18)²] = 128.', 'Error: each cell gives 1 + 1 = 2, so SS(error) = 8.', 'Total SS = 368, so SS(A × B) = 368 − 200 − 128 − 8 = 32.', 'F(0.05; 1, 4) = 7.71. All three F values are larger.'], end: 'Because the interaction is significant, do not describe one factor alone: more irrigation adds 4 with F1 but 12 with F2. Without repeated plots in each cell, the interaction cannot be separated from the error. One-way ANOVA has one factor and no interaction.' }),
      W(5, 'Which statistical test would you choose for different kinds of data? Show the chi-square test on the survey: smokers 54 with cancer and 126 without; non-smokers 36 with and 284 without.', 'কোন ডেটায় কোন পরীক্ষা? Chi-square করে দেখাও।',
        'Choose by asking: is the result a number or a category, how many groups are there, and are the same people measured twice? For two categories use **chi-square**: χ² = Σ (O − E)² / E, with E = row total × column total / grand total.',
        'সংখ্যার গড় তুলনা: দুই দল হলে t, তিন বা বেশি হলে ANOVA। গোনা সংখ্যা (কয়জন হ্যাঁ, কয়জন না) হলে chi-square।',
        { tb: [['Situation', 'Test'], ['One mean against a known value', 'One-sample t-test (z-test if σ is known)'], ['Means of two separate groups', 'Independent t-test'], ['The same people before and after', 'Paired t-test'], ['Means of three or more groups', 'One-way ANOVA'], ['Two factors', 'Two-way ANOVA'], ['Two categories', 'Chi-square test of independence'], ['Two numbers measured together', 'Pearson correlation, regression'], ['Data not normal, small sample', 'Mann–Whitney, Wilcoxon, Kruskal–Wallis']], ls: ['Expected counts: 180 × 90 / 500 = 32.4, then 147.6, 57.6 and 262.4.', 'Every |O − E| = 21.6, so χ² = 466.56 (1/32.4 + 1/147.6 + 1/57.6 + 1/262.4) ≈ 27.4.', 'df = (2 − 1)(2 − 1) = 1 and the critical value is 3.84. Reject independence: smoking and cancer are associated in this sample.'] }),
      W(5, 'Differentiate between correlation and regression. For study hours 1, 2, 3, 4, 5 and marks 50, 55, 65, 70, 80, find r and the regression line.', 'Correlation ও regression-এর পার্থক্য; r আর রেখার সমীকরণ বের করো।',
        '**Correlation** measures how strongly two variables move together in a straight line, with r from −1 to 1. **Regression** gives an equation to predict one from the other. Here r ≈ **0.993** and marks = **41.5 + 7.5 × hours**.',
        'Correlation বলে "একসাথে চলে কি না", regression বলে "এক ঘণ্টা বেশি পড়লে কত নম্বর বাড়ে" (৭.৫)। আর একসাথে চলা মানেই **কারণ** নয়: আইসক্রিম আর ডুবে যাওয়া দুটোই গরমে বাড়ে।',
        { ls: ['Means: x̄ = 3, ȳ = 64.', 'Sxy = Σ(x − x̄)(y − ȳ) = 75, Sxx = 10, Syy = 570.', 'r = 75 / √(10 × 570) ≈ 0.993, so r² ≈ 0.987: the hours explain about 98.7% of the variation in marks.', 'Slope b = Sxy / Sxx = 7.5. Intercept a = 64 − 7.5 × 3 = 41.5.', 'For 6 hours the line gives 86.5, but this is outside the data, so it should be used with care.'] }),
      W(10, 'Explain the steps of a research project, from the problem to the publication. Differentiate between qualitative and quantitative research.', 'গবেষণার ধাপগুলো লেখো; qualitative ও quantitative-এর পার্থক্য?',
        'Research is a planned search for new knowledge whose method other people can check and repeat.',
        'মনে রাখো: **সমস্যা → পড়া → প্রশ্ন → পদ্ধতি → ডেটা → বিশ্লেষণ → লেখা**। লেকচারার ভাইভায় নিজের thesis এই সাত ধাপে দুই মিনিটে বলতে পারলে দারুণ।',
        { ls: ['Choose a problem that is important, possible and of a suitable size.', 'Review the literature and find the **gap**: what is not yet known?', 'Write the research question, the objectives and, if needed, a hypothesis.', 'Design the study: method, sample, variables, tools and ethics approval.', 'Collect the data.', 'Analyse it with suitable tests and state the limits.', 'Write it (introduction, methods, results, discussion) and submit it to a suitable journal.', 'Answer the reviewers, revise and publish. Share the data and the code so that others can repeat the work.'],
          tb: [['', 'Qualitative', 'Quantitative'], ['Question', 'Why and how', 'How much and how many'], ['Data', 'Words, interviews, observation', 'Numbers, surveys, experiments'], ['Sample', 'Small, chosen for a purpose', 'Large, random if possible'], ['Analysis', 'Themes and coding', 'Statistics'], ['Result', 'Deep understanding', 'A measurement that can be generalised']] })
    ],
    viva: [
      V('What is CiteScore?', 'A free journal measure from Scopus. CiteScore for year Y is the number of citations received in the four years Y − 3 to Y by documents published in those same four years, divided by the number of those documents.', 'চার বছরের খাতা, Impact Factor-এর দুই বছরের বদলে।', ['Can the CiteScore and the Impact Factor of a journal be compared directly?', 'No. The database, the years and the kinds of documents are different.']),
      V('What is the h-index?', 'An author has index h if h of their papers have at least h citations each. For citations 10, 8, 5, 4, 3 the h-index is 4, because four papers have at least 4 citations but five papers do not have at least 5.', 'বড় থেকে ছোট সাজাও, ক্রমিক নম্বর যতক্ষণ citation-এর সমান বা কম, ততক্ষণ গোনো।'),
      V('What are the null and the alternative hypotheses?', 'H₀ says that there is no effect or no difference. H₁ says that there is one. The test looks for evidence against H₀.', 'নির্দোষ ধরা, আর অভিযোগ।'),
      V('What are Type I and Type II errors?', 'Type I is rejecting a true H₀, a false alarm, with probability α. Type II is failing to reject a false H₀, a missed effect, with probability β.', 'নির্দোষকে শাস্তি, আর দোষীকে ছেড়ে দেওয়া।', ['How do you reduce both?', 'Increase the sample size.']),
      V('When do you use one-way and when two-way ANOVA?', 'One-way when groups differ by one factor, for example three fertilisers. Two-way when there are two factors, for example fertiliser and irrigation; it also shows their interaction.', 'কয়টা কারণ বদলাচ্ছ সেটা গোনো।'),
      V('Why not use many t-tests instead of ANOVA?', 'Each test at 5% can give a false alarm, and the chances add up. With three groups and three tests it is already about 14%. ANOVA keeps it at 5% with one test.', 'বারবার লটারি কাটলে একসময় তো লাগবেই।'),
      V('What is the difference between a t-test and a z-test?', 'Both test means. A z-test needs a known population standard deviation, or a very large sample. A t-test uses the standard deviation of the sample, and its distribution has wider tails.', 'σ জানলে z, না জানলে t।'),
      V('What does a 95% confidence interval mean?', 'If the study were repeated many times, about 95% of the intervals made in this way would contain the true value.', 'জাল ফেলার পদ্ধতিটা ১০০ বারে ৯৫ বার মাছ ধরে।'),
      V('What is the difference between reliability and validity?', 'Reliability means that repeating the measurement gives the same result. Validity means that it measures what it should. A clock that is always five minutes fast is reliable but not valid.', 'প্রতিবার একই উত্তর, আর সঠিক উত্তর।'),
      V('What is peer review?', 'Experts in the same field read a paper before publication and advise the editor. In single-blind review the authors do not know the reviewers; in double-blind review neither side knows the other.', 'ছাপার আগে সহকর্মীদের কড়া চোখ।'),
      V('What is a predatory journal, and how do you recognise it?', 'A journal that takes fees but does no real review. Warning signs are promises to publish in a few days, false impact factors, no clear editors and many invitations by email. Check Scopus, Web of Science or DOAJ, and Think. Check. Submit.', 'টাকা দিলেই ছাপে।'),
      V('What is a systematic review, and how does a meta-analysis differ?', 'A systematic review collects and judges all the studies on a question by a fixed, published method. A meta-analysis combines their numbers statistically.', 'সব লেখা নিয়ম মেনে পড়া, আর সব সংখ্যা এক করা।'),
      V('What are independent and dependent variables?', 'The independent variable is what the researcher changes. The dependent variable is what is measured. In a fertiliser trial they are the fertiliser and the yield.', 'যা বদলাই, আর যা মাপি।'),
      V('What is the difference between primary and secondary data?', 'Primary data are collected by the researcher for this study. Secondary data were collected earlier by others, such as census data.', 'নিজের হাতে তোলা, আর অন্যের তোলা।'),
      V('What is the purpose of a literature review?', 'It shows what is already known, finds the gap, avoids repeating work and helps to choose the method.', 'বাড়ি বানানোর আগে পাড়াটা ঘুরে দেখা।')
    ] });

  // ═══════════ 🧮 গণিত ও ইংরেজি ═══════════
  before('gk', { id: 'apt', icon: '🧮', title: { bn: 'গণিত ও ইংরেজি', en: 'Maths and English' }, quick: true, map: ['Pipes, ratio, numbers', 'Grammar, voice, narration', 'Focus writing'],
    written: [],
    viva: [
      V('Pipe A fills a tank in 10 hours and pipe B in 15 hours. Pipe C empties it in 12 hours. With all three open, how long does it take to fill?', 'In one hour: 1/10 + 1/15 − 1/12 = (6 + 4 − 5)/60 = 5/60 = 1/12. So it takes 12 hours.', 'ঢোকে যোগ, বেরোয় বিয়োগ; শেষে উল্টে দাও।', null, AP),
      V('The product of two consecutive positive odd numbers is 143. What are they?', 'x(x + 2) = 143, so (x + 1)² = 144 and x = 11. The numbers are 11 and 13.', '143-এর কাছের বর্গ 144 = 12², তাই 12-র দুপাশের দুটো।', null, AP),
      V('If 4 students sit on each bench, 3 benches stay empty. If 3 sit on each bench, 6 students must stand. How many students are there?', 'With b benches: 4(b − 3) = 3b + 6, so b = 18. Students = 3 × 18 + 6 = 60. Check: 60/4 = 15 benches are used and 3 are empty.', 'ছাত্র একই, তাই দুইভাবে লিখে সমান বসাও।', null, AP),
      V('A : B = 3 : 4 and B : C = 5 : 6. If A gives 5,000 to B, the ratio of A to B becomes 1 : 2. How much did the three have in total?', 'A : B : C = 15 : 20 : 24. (15k − 5000)/(20k + 5000) = 1/2 gives 10k = 15,000, so k = 1500. Total = 59 × 1500 = 88,500 taka. Check: 22,500 − 5,000 = 17,500 and 30,000 + 5,000 = 35,000.', 'আগে B-কে দুই অনুপাতে সমান করো: 4 আর 5-এর লসাগু 20।', null, AP),
      V('A mailbox of 2 GB holds 350 MB, 1.25 GB, 900 KB and 120 MB. How much space is left (1 GB = 1000 MB)? Can a 300 MB file arrive?', 'Used = 350 + 1250 + 0.9 + 120 = 1720.9 MB, so 2000 − 1720.9 = 279.1 MB is left. A 300 MB file does not fit. At least 20.9 MB must be deleted, with the trash emptied, or the file can be shared by a cloud link.', 'সব MB-তে আনো, তারপর যোগ।', null, BB),
      V('Choose: By the time we arrived, the film ___. (started / had started / has started)', 'had started. The earlier of two past events takes the past perfect.', 'দুই অতীতের আগেরটা had + V3।', null, AP),
      V('Fill in: She is good ___ solving problems.', 'at. "Good at" is used for a skill.', 'দক্ষতায় at।', null, AP),
      V('Correct: Neither the teacher nor the students was present.', 'Neither the teacher nor the students were present. With "neither … nor", the verb agrees with the nearer subject.', 'ক্রিয়ার সবচেয়ে কাছেরজনকে দেখো: students, তাই were।', null, AP),
      V('What is the noun form of "decide"?', 'Decision. The adjective is decisive.', 'divide → division-এর মতো।', null, AP),
      V('Choose: I wish I ___ taller. (am / were / will be)', 'were. An unreal wish about the present uses the past form.', 'অসম্ভব ইচ্ছা: were।', null, AP),
      V('Choose: Hardly ___ the station when the train left. (I had reached / had I reached / I reached)', 'had I reached. A negative adverb at the start causes inversion: Hardly had … when, No sooner had … than.', 'Hardly শুরুতে এলে had আগে, কর্তা পরে।', null, AP),
      V('Change to passive: Someone has stolen my bicycle.', 'My bicycle has been stolen.', '"Someone" লেখা লাগে না।', null, AP),
      V('Change to indirect speech: She said to me, "Will you help me tomorrow?"', 'She asked me if I would help her the next day.', 'প্রশ্ন → if; will → would; tomorrow → the next day।', null, AP),
      V('What does "meticulous" mean?', 'Extremely careful about details.', 'খুঁটিয়ে দেখা মানুষ।', null, AP),
      V('Join with "despite": It was raining heavily. They continued the match.', 'Despite the heavy rain, they continued the match. After "despite" use a noun or an -ing form, and never "of".', 'Despite-এর পর বাক্য নয়, noun।', null, AP),
      V('Give an outline for an essay: Job prospects in the age of artificial intelligence.', 'Introduction with a clear view: AI changes tasks more than it removes all jobs. Then four short parts: work at risk (repeated and routine work); new work (data, AI engineering, safety, maintenance); the situation in Bangladesh (garments, outsourcing, a young population); what to do (skills, teaching, rules, lifelong learning). End with a balanced conclusion.', 'প্রতি অনুচ্ছেদে এক কথা, এক উদাহরণ। শুরু আর শেষে একই অবস্থান।', null, AP),
      V('Give an outline for a focus writing: Data security challenges in banks.', 'Why it matters (money and trust); the threats (phishing, ransomware, insiders, old systems, outside suppliers); one known case, such as the Bangladesh Bank theft of 2016 through SWIFT messages; protection (2FA, least privilege, encryption, patching, monitoring, backups, staff training, following the rules of the central bank); and a conclusion that security is a continuous process and not a product.', 'সমস্যা, উদাহরণ, সমাধান, উপসংহার।', null, NET)
    ] });

  // ═══════════ সাধারণ জ্ঞান ═══════════
  of('gk').viva.push(
    V('What are the fundamental principles of state policy in the Constitution of Bangladesh?', 'The Constitution names four: nationalism, socialism, democracy and secularism (Article 8). The July National Charter proposed changing them, and voters supported the charter in the referendum of February 2026, so check whether an amendment has been passed.', 'চারটি। তবে **জুলাই সনদে বদলের প্রস্তাব** আছে, পরীক্ষার আগে সর্বশেষ অবস্থা দেখে নাও।', null, NET),
    V('Which agreements ended the First World War?', 'The fighting ended with the Armistice of 11 November 1918. The Treaty of Versailles, signed on 28 June 1919, made peace with Germany.', 'যুদ্ধ থামাল armistice, শান্তি আনল Versailles। চুক্তি চাইলে Versailles।', null, NET),
    V('Roscosmos is the space agency of which country?', 'Russia.', 'NASA যেমন যুক্তরাষ্ট্রের, ISRO ভারতের।', null, NET),
    V('The Durand Line is the border between which two countries?', 'Afghanistan and Pakistan.', 'Radcliffe Line ভারত–পাকিস্তান, গুলিয়ো না।', null, NET),
    V('Where was COP30 held?', 'In Belém, Brazil, in South America, in November 2025.', 'আমাজনের মুখে।', null, NET),
    V('Which city is known as the first paperless government in the world?', 'Dubai, which announced it in December 2021.', 'ঘোষণাটা দুবাই সরকারের নিজের।', null, NET),
    V("What is the name of China's commercial aircraft maker?", 'COMAC, the Commercial Aircraft Corporation of China. Its C919 is a narrow-body passenger jet.', 'Boeing, Airbus, COMAC।', null, NET),
    V('Where is the Shat Gombuj (Sixty Dome) Mosque?', 'In Bagerhat. It was built by Khan Jahan Ali in the 15th century and is part of a UNESCO World Heritage Site.', 'নাম ষাট গম্বুজ, আসলে গম্বুজ আরও বেশি।', null, NET),
    V('How many foreign commercial banks operate in Bangladesh?', 'Nine, according to the Bangladesh Bank report for June 2026.', 'সংখ্যা বদলাতে পারে, Bangladesh Bank-এর সাইটে মিলিয়ে নাও।', null, NET),
    V('In exports, what does DPP stand for?', 'Digital Product Passport: a digital record of the materials, origin and environmental effect of a product. The European Union is introducing it, and it matters for textiles from Bangladesh.', 'পোশাকের ট্যাগে QR কোড, স্ক্যান করলে পুরো ইতিহাস।', null, NET)
  );

  // ═══════════ বারবার আসা টপিক: এখন ১০টি লেকচারার পরীক্ষা (BAUST 2025 ও 2026 যোগ) ═══════════
  window.LECT_PAPERS.push(B5, B6);
  const hot = (en, p, what) => { const h = window.LECT_HOT.find(x => x.t.en === en); if (!h) throw new Error('hot: ' + en); h.p.push(...p); if (what) h.what += ', ' + what; return h; };
  hot('Networking', [B6], 'DMZ, SSL/TLS').to.push('sec');
  hot('Operating systems', [B5, B6], 'buddy system, page table size, kernels');
  hot('DLD, architecture and microprocessor', [B6], 'DLX pipeline');
  hot('Writing code by hand', [B5, B6], 'quick sort partition');
  hot('Discrete math and probability', [B5], 'functions');
  window.LECT_HOT.push({ t: { bn: 'Algorithm: sorting, shortest path, complexity', en: 'Algorithms: sorting, shortest path, complexity' }, p: ['LUSA', 'BAU', B5, B6], to: ['algo', 'graph'], what: 'Time and space complexity, Dijkstra, knapsack, merge sort, counting sort, correctness' });
})();
