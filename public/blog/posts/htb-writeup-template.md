# HTB: Example

> **Box:** Example  
> **OS:** Linux  
> **Difficulty:** Easy  
> **Status:** Retired

A short summary of the box and the main attack path. Replace this with the real story: what the box exposed, how you got the initial foothold, and how you escalated to root.

![Enumeration notes](/portfolio-inner-site/blog/images/example/enumeration.svg)

---

## Recon

Start with a quick scan to see what is exposed.

```bash
nmap -sC -sV -oN nmap/initial 10.10.10.X
```

Key findings:

| Port | Service | Notes |
|------|---------|-------|
| 22   | SSH     | OpenSSH |
| 80   | HTTP    | Web app |

## Enumeration

Dig into the interesting services.

```bash
gobuster dir -u http://10.10.10.X -w /usr/share/wordlists/dirb/common.txt
```

Notes on what you found and why it matters. Add screenshots here when they help the reader follow along.

## Foothold

Explain the vulnerability and the steps to get a shell.

```bash
# example payload / exploit command
curl -i http://10.10.10.X/vulnerable-endpoint
```

Verify access:

```text
$ whoami
www-data
```

## Privilege Escalation

What you enumerated locally and how you escalated.

```bash
linpeas.sh
sudo -l
```

Explain the privesc path step by step. Include the exact command, the output that mattered, and why it worked.

## Flags

- **user.txt:** `HTB{...}`
- **root.txt:** `HTB{...}`

## Lessons Learned

- What worked well
- What to remember next time
- Any detection or blue-team notes
