# TrackerV2
The next iteration of ClassTracker, made using a dynamic list of classes and without AWS.

ClassTracker/
├── client/                  # React frontend (Vite)
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── lib/
│   │   │   └── supabase.js  # Supabase client
│   │   └── pages/
│   └── .env
│
├── server/                  # Node.js + Express backend
│   ├── routes/
│   │   ├── advise.js        # AI advising endpoint
│   │   └── courses.js       # Course catalog/data
│   ├── services/
│   │   ├── ai.js            # Claude API calls (replaces Bedrock)
│   │   └── supabase.js      # Supabase admin client
│   ├── middleware/
│   │   └── auth.js          # Verify Supabase JWT
│   └── index.js
│
└── supabase/
    └── migrations/          # SQL schema files
