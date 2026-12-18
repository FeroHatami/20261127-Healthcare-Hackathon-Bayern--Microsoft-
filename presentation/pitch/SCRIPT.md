# Smart RoboWard · five-minute pitch script

Seven slides, 4 minutes 50 seconds at a calm pace. Press T in the presenter to show a timer.

| # | Slide | Time | Running total |
| --- | --- | --- | --- |
| 1 | Title | 0:15 | 0:15 |
| 2 | Heart attack scenario | 0:35 | 0:50 |
| 3 | Robots already ride the elevator | 0:25 | 1:15 |
| 4 | Where attackers get in | 0:40 | 1:55 |
| 5 | Live demo | 1:50 | 3:45 |
| 6 | Financial impact | 0:45 | 4:30 |
| 7 | Thank you | 0:20 | 4:50 |

## 1 · Title (15 s)

Hello, we are Team 9, and this is Smart RoboWard. Hospitals are starting to use delivery robots. We keep the hospital safe when those robots get hacked.

## 2 · Heart attack, 03:12 (35 s)

Tuesday night, twelve past three. Thomas is fifty-eight and arrives with a severe heart attack. The heart lab is on floor three. He needs the elevator.

It is not coming. Hackers have sent every elevator to the top floor and are holding it there. Thomas is put back in the ambulance and driven forty minutes to another hospital.

Nobody attacked the heart lab. They attacked the elevator.

## 3 · Robots already ride the elevator (25 s)

How do hackers get to an elevator? Through the robots. Robots already carry medication, blood samples and meals through hospitals, and they call the elevator themselves. One bed-transport robot can give back about thirteen hundred staff hours a year. So they are coming, and that is good. But every robot that can call an elevator is a new remote control for it.

## 4 · Where attackers get in (40 s)

Here is the door. The software that controls the robots usually runs in the cloud, because that is easier and cheaper for the hospital. That cloud software talks to the central hospital software, and from there to the elevators, the operating room, the lighting, the cooling.

So an attacker on the internet who gets into the fleet software has a path into the building. Today that connection is trusted. Our idea is simple: trust nothing in the middle, and let nothing move without an order the hospital signed.

## 5 · Live demo (1 min 50 s)

**Open the comparison page. Stay on the top.**

We did not want to guess which protection works. So we built nine, from an open network to our own design, and attacked every one with the same twenty-nine attacks.

**Scroll to "The nine approaches".**

Here they are, best first. A guest list at the entrance stops three. An encrypted connection, what most systems use today, stops twelve. Our design stops all twenty-three in the main list.

**Scroll to "See it happen". "Send the robot to the basement" is already selected.**

This runs live. A hacked fleet server tries to send a robot carrying medication to the basement. With encryption alone, the robot goes. With our design, the robot checks the hospital's signature and refuses.

**Click "Hold the lift hostage".**

And Thomas's elevator. Fifty forged calls. With encryption alone the lift answers them. With ours, not one gets through.

**Open the control room. Click "A patient needs the lift".**

And when a patient does need the lift, the robot waits, a porter takes the parcel, and the ward still knows who has it. The hospital keeps working.

## 6 · Financial impact (45 s)

What does a hack cost? Lukaskrankenhaus Neuss was down for five days in 2016. Fixing it cost one million euros, and every day closed puts another three hundred and fifty thousand of revenue at risk. Düsseldorf University Hospital could take no emergency patients for thirteen days. And one robot drawer can hold forty thousand euros of cancer drugs.

That is before lost patients, stolen data and ransom.

Our market: about fifteen thousand hospitals in the EU. At fifteen thousand euros a year, that is two hundred and twenty-five million. With ten percent of it, twenty-two million a year.

## 7 · Thank you (20 s)

Robots in hospitals are here to stay. We make sure no hacker can use them to stop the elevator.

Everything you saw is simulated, with real cryptography, and we attacked our own design before showing it to you. Thank you.

## If you run short of time

- Cut the control room part of the demo (saves 20 s).
- On slide 6, say only the Neuss number and the market line (saves 20 s).

## If they ask

- **Is it real?** The devices are simulated. The cryptography is real, and the attacks run live in the browser.
- **Who wrote the attacks?** We did. A second reviewer then attacked our code twice, and every break it found is now a test.
- **What still gets through?** Three things: someone can see when a robot talks, a hacked fleet server can go silent so robots pause, and a flood from inside the wired network. We show them on the page.
- **Why not just encrypt?** We tested that. It stops twelve of twenty-three, because the server in the middle is still trusted.
