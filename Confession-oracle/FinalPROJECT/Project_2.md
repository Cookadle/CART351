I created the Oracle Confession due to a rumour I heard. The rumour was that someone was using AI to read their tea leaves and give them a reading based on that. I was raised around the occult, such as brujera work and card reading, and my parents actively get readings. As we evolve, AI is taking a more distinct role in our society, and so I wondered: What would it be like if AI became an oracle reader? Something that is rooted in the physical world would translate differently once we remove the physical.  Beliefs aside, many people who engage in the occult use physical signs such as body language, eye contact, and speech to read more into the person. What happens when it is adapted to a digital app? What will the program read when the exchange happens on a screen with no visual clues?
 <br>
The first goal was to create a space for people to confess their secrets, receive a fortune, and go on about their day not knowing the fortune they receive is someone else’s confession.
<br>
Data isn’t neutral; it is often collected in the background without your knowledge. Accepting/refusing cookies is often useless, as they already collect data without our agreement. As the client lands on the oracle, information is already collected. While the client thinks they are following a predestined route that seems pretty straightforward, from the minute they clicked enter on the website, the AI is tracking any available info. Just as a human oracle would collect information by using your body language and such, the computerised oracle collects your hesitation, scrolling time and hesitation.
<br>
The second goal was to collect and store everyone’s confessions and return 1 fortune per confession. Ideally, you should not get your confession back.
One of my main inspirations was this [art exposition](https://www.itsnicethat.com/articles/candy-chang-confessions) from 14 years ago. In this show, confessions are used as a way to connect as a community, showing we all have our quirks and flaws and that we are more similar than different. 2012 was peak Web 2.0; most technology used in 2026 is a part of web 3.0 /4. My intentions came as the project got brought to life. At first, it was to have an oracle give a fortune. The first goal and intention of this project was to see how the occult world translates into the digital world. The second goal was to invent a computerised oracle that would pretend to know you and what you want to hear based on your data. 

<br>

In my first phase of mini project one, I had a 2-route setup: Confession and Oracle. You were greeted with a text box and a prompt to get a fortune right under it. At that point in time, the app was still free. By that I mean, that the user didn’t have to participate and did not have to give any information to receive a fortune. They could generate as many confessions as they wanted even though they hadn’t given any. Often users would receive their own fortunes back within their first confession, which ruined the sense of uniqueness. The CSS was also very bare, very plain; the goal was to make it this otherworldly experience, but I initially didn’t focus on that aspect of the app.

<br>

![Entry of Oracle](Entry_Oracle.png)

<br>

After peers’ feedback, I was left with 2 big critiques: the CSS and the experience it could add to my app. Second, the flow of the app and the constraints. Because anyone was able to get a confession regardless of whether they donated a confession or not. It wasn’t really as invasive and intriguing as getting your fortune read.<br>
I first worked on my CSS; I first set up the background to be gloomier and used a gradient on it. I also saw an orb cursor online; I had a double orb where one orb was following the mouse and the other was going in the opposite direction. At first, it was meant to copy circus lights; when the curtains are closed, they often make orb lights dance on the curtain before focusing on the centre. I ended up changing it to one orb following the mouse simply because I felt like it was too much. CSS is not my strong point, so I admit to A) copying my previous CSS and B) using AI to clean up my code/fix mistakes. While the CSS make the app more immersive, I feel that the writing and the way I form the question is what truly make it immersive. The CSS is a simple gradient with a light orb cursor at the start. There’s a receipt CSS for the data at the end, which is a nice way to close it up.

<br>

![Confession ](Confession_Oracle.png)

<br>

Once the basic CSS was established, I just had a pretty confession page; it was time to establish our motto and its logic: The oracle does not give without first taking. Instead of having the confession stage and the fortune stage on the same stage, I separated them and added its many constraints. I already had a safeguard added for empty confession in my JS, so I made the confession part, from writing to clicking the button, its own stage. Unless you cleared stage confession you could not advance further. At this point, we have a witchy-like background, a confession stage and a receive your fortune stage.

<br>

![Fortune](Fortune_Oracle.png)

<br>

 Despite having those 2 stages, it still didn’t feel like an actual oracle experience. I got reminded of Pokémon Go (which got exposed)for using its users as a way to draw/create an accurate map. The game got away with it thanks to their very long terms, which most customers forgot about. From the moment you play this game, your location is being used and taken, which is insane! So the idea came from that: the minute you ENTER the oracle, your data gets tracked before you finish the full experience. From now on, the oracle tracks whether you are cautious or not based on how much time you spent on the terms; if you scroll up, you cannot enter without acknowledging the terms fully. Analysing the time spent and scroll movements in this case is the equivalent (in data form) of a human reading body language and consulting their personal knowledge.

<br>

I thought to add more data collection. Giving a fortune and receiving one is simple and can feel a bit more like a generator rather than an oracle trying to read us. Therefore, I added offerings which are disguised as questions. It also serves to make the client forget they agreed to the oracle terms by immersing them in a ‘personal’ moment. The questions are disguised as the data you are willingly giving, when truly the answer doesn’t matter. All that is taken again is the hesitation and the pauses when writing, which will only be used to make false assumptions about the user.

<br>

![Offering questions](Offering_questions_Oracle.png)

<br>

Once the toll and offering question were established as their own stage, I ran the app from start to finish and realised I need a final stage and idea. How can I evaluate and read the user beyond a random confession? I could have used an API that correlates certain words to certain emotions or beliefs, but that felt very straining. When my parents receive readings, they get a paper back with instructions on what to watch out for, what numbers to avoid, chakra blockages, etc. The receipt follows the same principles, but instead your behaviour gets read and analysed based on the hidden data.

<br>

![Receipt of collected data](Receipt_Data_Oracle.png)

<br>

I also wanted to illustrate that our data isn’t truly ours once it’s online; it’s sold and reused across the web to a certain extent. Meaning that it might be used and manipulated by whoever, however. The wall serves that purpose. Once the user enters the collective wall, they will find their confession in there. However, they cannot be mad; it was written in the terms that I would be using their confessions however I please. On top of that, their confession is also saved in my Mongo database! The more a fortune was given out, the bigger it gets every time. As time passes, the text becomes paler but never fully faint, the same way our data never fully disappears.

<br>

![Collective wall of confessions](Collective_Wall_Oracle.png)

<br>

There are more features I wanted to implement, such as having the app read the user’s system name and cross-checking if it’s true compared to the given name, instead of having the oracle always assume it’s a fake name. I also wanted to make it so that if a fortune was given recently, the opacity goes up again. Making the opacity go up when receiving a new confession AND when giving a fortune would make the wall more alive. The wall could also have more leaked data, such as people’s names or at least the name they gave to the oracle; using the answer to their questions as floating data would make it even more intrusive. The CSS could also use some image background, such as a starry sky or sparkles animation coming down the screen.Eventually I also wanted to add a function where any plural and gendered pronouns such as she/he/they are converted to I or it; that way any confessions read would be read as the first person even if it’s not received that way or meant to be read as such.

<br>