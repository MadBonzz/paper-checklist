window.checklistTemplate = {
    title: "Research Paper Publication Checklist",
    sections: [
        {
            title: "Introduction & General Notes",
            items: [
                {
                    id: "intro-1",
                    title: "Important (1): Essential Attachments",
                    type: "media-checkbox",
                    task: "Attach all info/doc required in comments next to points for easy access.",
                    references: [
                        { text: "See this as example", url: "https://cypress-empress-fce.notion.site/2994815df53a81b6baabf7a2df047d2c?pvs=25" }
                    ]
                }
            ]
        },
        {
            title: "Post first draft (4-8 weeks before deadline)",
            items: [
                {
                    id: "draft-1",
                    title: "LLM Reviewer Feedback",
                    type: "text",
                    task: "Ask an LLM to give feedback as if it is a reviewer at NeurIPS following NeurIPS guidelines.",
                    references: [
                        { text: "NeurIPS guidelines for reviewers", url: "https://neurips.cc/Conferences/2025/ReviewerGuidelines" },
                        { text: "Chat History Example", url: "https://chatgpt.com/share/68f740e1-8638-800c-8a88-0775df6b1b39" }
                    ]
                },
                {
                    id: "draft-2",
                    title: "Iteration",
                    type: "checkbox",
                    task: "Iterate based on feedback until satisfied."
                },
                {
                    id: "draft-3",
                    title: "Kickass Graphics/Media",
                    type: "media",
                    task: "Invest time in a 30-second video or attractive GIF. People decide to engage based on a single figure.",
                    references: [
                        { text: "Hot papers at Alphaxiv", url: "https://www.alphaxiv.org/?sort=Hot" },
                        { text: "Huggingface top papers", url: "https://huggingface.co/papers" }
                    ]
                }
            ]
        },
        {
            title: "Pre-Submission (2-4 weeks before deadline)",
            subsections: [
                {
                    title: "Paper Checklist",
                    items: [
                        {
                            id: "pre-paper-1",
                            title: "Complete Paper Draft",
                            type: "text-checkbox",
                            task: "Review tips on writing and making good figures. Ensure no LLM-generated text (use detectors).",
                            references: [
                                { text: "Tips on writing a good paper", url: "https://docs.google.com/document/d/1IamrUmqftymD7K-UeUaRmT0Wm2y3HOHIusAXYDYSNzM/edit?tab=t.0#heading=h.5ypj4xm8ukua" },
                                { text: "Tips on making good figures", url: "https://docs.google.com/document/d/1iHANmcrkShRF3GMbqYb2xESQf7IcWS9HPMMg6KVU2t8/edit?usp=sharing" }
                            ]
                        },
                        {
                            id: "pre-paper-2",
                            title: "Lossfunk Standards",
                            type: "checkbox",
                            task: "Use official templates, Lossfunk affiliation, and email.",
                            references: [
                                { text: "Official Lossfunk templates", url: "https://drive.google.com/drive/u/1/folders/1dmquILziU6d8fhwC1h2iPGj3eihd-kJb" },
                                { text: "Download Logos", url: "https://drive.google.com/drive/folders/1w1r-P43E2yqel-dZBXBTOg2IrhSVEiJh?usp=sharing" }
                            ]
                        },
                        {
                            id: "pre-paper-3",
                            title: "Social Media Visuals",
                            type: "media",
                            task: "1-2 attractive visuals (Excalidraw/Draw.io) with Lossfunk logo.",
                            references: [
                                { text: "draw.io", url: "http://draw.io/" },
                                { text: "Logo Variants/Options", url: "https://lossfunk.slack.com/archives/C08H2U5KP8F/p1759847536772449" }
                            ]
                        },
                        {
                            id: "pre-paper-4",
                            title: "Paper Walkthrough",
                            type: "checkbox",
                            task: "Have a non-expert colleague summarize the paper to test clarity."
                        },
                        {
                            id: "pre-paper-5",
                            title: "Final Approvals",
                            type: "checkbox",
                            task: "Get final approval from Paras."
                        }
                    ]
                },
                {
                    title: "Code Checklist",
                    items: [
                        {
                            id: "pre-code-1",
                            title: "GitHub Preparation",
                            type: "checkbox",
                            task: "Upload to Lossfunk GitHub (Private repo initially)."
                        },
                        {
                            id: "pre-code-2",
                            title: "Readme & Reproducibility",
                            type: "text",
                            task: "Clean code, proper README.md, and reproduction scripts. Have a teammate reproduce results."
                        }
                    ]
                },
                {
                    title: "Exposure & Outreach Checklist",
                    items: [
                        {
                            id: "pre-out-1",
                            title: "Venue Shortlist",
                            type: "text",
                            references: [
                                { text: "ML/AI Forums List", url: "https://docs.google.com/document/d/1BDusD-mTjCzO1Gjh8MSfcg2DWHQqdJL1A9wLU-eqH9Q/edit?usp=sharing" }
                            ]
                        },
                        {
                            id: "pre-out-2",
                            title: "Influencer/Researcher List",
                            type: "text",
                            task: "List relevant handles/subreddits/discords. Compile email IDs of cited researchers."
                        },
                        {
                            id: "pre-out-3",
                            title: "Blog Post (Substack) Draft",
                            type: "text",
                            task: "Eye-catching title, different from paper.",
                            references: [
                                { text: "Lossfunk Substack Example", url: "https://letters.lossfunk.com/p/do-llms-know-when-theyve-gotten-a" }
                            ]
                        },
                        {
                            id: "pre-out-4",
                            title: "Twitter Thread Draft",
                            type: "text",
                            task: "First tweet must have eye-catching figure. Tag authors and compute partners (AWS, Jarvis).",
                            references: [
                                { text: "Sakana AI Example", url: "https://x.com/SakanaAILabs/status/1975101218558267809" },
                                { text: "Lossfunk Example", url: "https://x.com/lossfunk/status/1983509644355268908" }
                            ]
                        },
                        {
                            id: "pre-out-5",
                            title: "Project Website (Optional)",
                            type: "text",
                            references: [
                                { text: "Why AI Scientists Fail", url: "https://whyaiscientistsfail.lossfunk.com/" },
                                { text: "Language-Culture", url: "https://language-culture.vercel.app/" },
                                { text: "Intelligence Curse", url: "https://intelligence-curse.ai/" },
                                { text: "Disco RL", url: "https://google-deepmind.github.io/disco_rl/" }
                            ]
                        }
                    ]
                }
            ]
        },
        {
            title: "ArXiv Submission (Week 0)",
            items: [
                {
                    id: "arxiv-1",
                    title: "AI Detector Verification",
                    type: "media",
                    task: "Run title/abstract/intro through Pangram."
                },
                {
                    id: "arxiv-2",
                    title: "ArXiv Upload",
                    type: "checkbox",
                    task: "Ensure Lossfunk metadata is added."
                },
                {
                    id: "arxiv-3",
                    title: "GitHub Public",
                    type: "checkbox"
                },
                {
                    id: "arxiv-4",
                    title: "HuggingFace Upload",
                    type: "text",
                    task: "Upload evals, data, or benchmarks."
                }
            ]
        },
        {
            title: "Day-of-Launch Quick Check",
            items: [
                {
                    id: "launch-1",
                    title: "Verification",
                    type: "checkbox",
                    task: "ArXiv live, AlphaXiv live, Blog posted, Twitter thread ready, Email forwarding working."
                }
            ]
        },
        {
            title: "Launch Day (ArXiv publication)",
            items: [
                {
                    id: "pub-1",
                    title: "Social Media Blitz",
                    type: "checkbox",
                    task: "Timing 6-7pm IST. Authors quote-retweet with commentary."
                },
                {
                    id: "pub-2",
                    title: "Key Author Threads",
                    type: "text",
                    references: [
                        { text: "Shashwat Goel", url: "https://x.com/ShashwatGoel7/status/1966527903568637972" },
                        { text: "Jessy Lin", url: "https://x.com/realJessyLin/status/1980662516285075762" },
                        { text: "Akshit", url: "https://x.com/akshitwt/status/1966528572774080895" }
                    ]
                },
                {
                    id: "pub-3",
                    title: "Forum Posting",
                    type: "checkbox",
                    task: "Reddit (r/machine-learning), Discord, LessWrong, HuggingFace, Hacker News.",
                    references: [
                        { text: "Reddit Post", url: "https://www.reddit.com/r/deeplearning/comments/1oj4c7a/new_paper_from_lossfunk_ai_lab_india_think_just/" },
                        { text: "LessWrong Crosspost", url: "https://www.lesswrong.com/posts/fxKXm7YGK7KHQxEa7/human-behavior-is-an-intuition-pump-for-ai-risk" }
                    ]
                },
                {
                    id: "pub-4",
                    title: "Institutional Sharing",
                    type: "text",
                    references: [
                        { text: "WhatsApp Announcement Format", url: "https://cypress-empress-fce.notion.site/Whatsapp-Annoucement-Format-309b644c6bdc805ca7bac38c7c46ed12?pvs=25" }
                    ]
                }
            ]
        },
        {
            title: "Launch + 2 days",
            items: [
                {
                    id: "post-1",
                    title: "Feedback Compilation",
                    type: "text",
                    task: "Monitor replies, compile feedback, and send summary to Paras."
                }
            ]
        },
        {
            title: "Main Conference Submission",
            items: [
                {
                    id: "conf-1",
                    title: "Venue Submission",
                    type: "checkbox",
                    task: "Submit improved version including community feedback."
                }
            ]
        },
        {
            title: "Standard Examples (Gold Standards)",
            items: [
                {
                    id: "std-1",
                    title: "Twitter Threads",
                    type: "text",
                    references: [
                        { text: "Keyon Vafa", url: "https://x.com/keyonV/status/1943730486280331460" },
                        { text: "Anthropic AI", url: "https://x.com/AnthropicAI/status/1983584136972677319" },
                        { text: "Sergey Levine", url: "https://x.com/svlevine/status/1976842713585926399" }
                    ]
                },
                {
                    id: "std-2",
                    title: "Videos",
                    type: "media",
                    references: [
                        { text: "Space DJ - Google Deepmind", url: "https://x.com/GoogleDeepMind/status/1982818213206315120" }
                    ]
                }
            ]
        }
    ]
};
