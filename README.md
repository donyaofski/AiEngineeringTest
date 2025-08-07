# Take-Home Test – AIEng

Hi there!
This repository contains my submission for the AIEng take-home assignment. I'm excited to share how I approached the task, and I hope it reflects both my technical skills and my enthusiasm for collaborating on international, meaningful projects.

# Project Goal

The goal of this project was to create a backend endpoint that accepts a trip destination and duration, then returns a day-by-day itinerary generated using a large language model (LLM). I’ve used Firebase to manage job status and responses, and OpenAI to generate the itinerary content.

The endpoint responds immediately with a `jobId`, and the actual result is processed in the background and updated in Firestore.

# Tech Stack

- Cloudflare Workers – lightweight, serverless backend  
- Hono – ultra-light web framework for Cloudflare  
- Firebase Admin SDK – storing job status and results  
- OpenAI API – LLM-generated travel itineraries  
- nanoid – to generate unique job IDs  
- Wrangler – to configure and deploy Workers

# How to Run the Project

1. Clone the repo:

   ```bash
   git clone https://github.com/donyaofski/AiEngineeringTest.git
   cd AiEngineeringTest

2. Install dependencies:
npm install

3. Add your API key:
I created a .env file named: .env.local
Inside it, you can define your key like this
VITE_API_KEY=your-key-here
- Replace your-key-here with the key provided by AIEng.

4. Run the project:
npm run dev
This will start the app locally at http://localhost:5173


*A Few Notes from Me

This was a fun exercise and a great way to reflect how I think and structure projects. I’ve worked in international environments before — including with European and American teams — and I truly enjoy the energy that comes with global collaboration.

Thanks again for reviewing this, and I’m looking forward to the next steps!

Warm regards,
Donya Partovi
