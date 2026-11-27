import json
import re

# Read story text
with open('public/daniel_story.txt') as f:
    story_text = f.read().strip()

# Read word timestamps
with open('public/project_assets/timestamps.json') as f:
    words = json.load(f)

# Split story into distinct dramatic beats/sentences
sentences = [
    "At exactly 2:13 a.m., Daniel heard three knocks on his bedroom window.",
    "Knock. Knock. Knock.",
    "He froze.",
    "His bedroom was on the third floor.",
    "He slowly sat up and stared at the window.",
    "Outside, the rain poured heavily, and the streetlights flickered in the distance.",
    "Then came another three knocks.",
    "Knock. Knock. Knock.",
    "His phone vibrated.",
    "A message from his mother: \"Daniel, are you awake?\"",
    "He typed, \"Yes. Why?\"",
    "Her reply came immediately: \"Don't look outside your window. Whatever happens, don't look.\"",
    "Daniel's heart began racing.",
    "Before he could respond, another message arrived: \"I'm serious. I'm downstairs. I can hear someone knocking on your window.\"",
    "He stared at the message.",
    "His mother was downstairs?",
    "Then who had been knocking?",
    "Suddenly, his bedroom door creaked open.",
    "His mother stood there, holding a candle.",
    "\"Daniel,\" she whispered. \"Come downstairs.\"",
    "He couldn't move.",
    "His phone vibrated again.",
    "Another message from his mother: \"Don't trust the woman who just entered your room.\"",
    "Daniel slowly raised his eyes.",
    "The woman standing by his door was smiling.",
    "But the candlelight revealed something strange.",
    "Her shadow wasn't facing the same direction as her body.",
    "Then she spoke.",
    "\"Daniel, why are you reading messages?\"",
    "His phone vibrated one final time.",
    "\"I'm outside your window. PLEASE LET ME IN.\"",
    "Daniel's blood turned cold.",
    "Slowly, he turned towards the woman.",
    "She was still smiling.",
    "Then she whispered, \"You see? Even your mother knows I'm not supposed to come inside.\"",
    "The candle went out.",
    "And from the darkness, Daniel heard three knocks.",
    "Not on the window.",
    "Not on the door.",
    "But from inside his wardrobe.",
    "Knock. Knock. Knock."
]

def clean(w):
    return re.sub(r'[^a-zA-Z0-9]', '', w).lower()

word_idx = 0
aligned_scenes = []

for s_idx, sentence in enumerate(sentences):
    s_words = [clean(w) for w in sentence.split() if clean(w)]
    if not s_words:
        continue
    
    start_time = None
    end_time = None
    matched_words = []
    
    # Match sequential words
    for target in s_words:
        # Search forward in words
        temp_idx = word_idx
        found = False
        while temp_idx < len(words) and temp_idx < word_idx + 15:
            w_clean = clean(words[temp_idx]['word'])
            if target in w_clean or w_clean in target:
                if start_time is None:
                    start_time = words[temp_idx]['start']
                end_time = words[temp_idx]['end']
                matched_words.append(words[temp_idx])
                word_idx = temp_idx + 1
                found = True
                break
            temp_idx += 1
        if not found and word_idx < len(words):
            # Advance word_idx anyway if we're progressing
            pass

    if start_time is None:
        start_time = aligned_scenes[-1]['end'] if aligned_scenes else 0.0
    if end_time is None:
        end_time = start_time + 2.0

    aligned_scenes.append({
        'id': s_idx + 1,
        'sentence': sentence,
        'start': round(start_time, 2),
        'end': round(end_time, 2),
        'startFrame': int(round(start_time * 30)),
        'endFrame': int(round(end_time * 30)),
    })

# Smooth out any gaps between consecutive sentences so scene transitions are seamless
for i in range(len(aligned_scenes) - 1):
    curr_s = aligned_scenes[i]
    next_s = aligned_scenes[i+1]
    if curr_s['end'] < next_s['start']:
        # Extend current scene to cover the pause
        mid = round((curr_s['end'] + next_s['start']) / 2, 2)
        curr_s['end'] = mid
        curr_s['endFrame'] = int(round(mid * 30))
        next_s['start'] = mid
        next_s['startFrame'] = int(round(mid * 30))

# Extend last scene slightly for dramatic silence / blackout
last_word_end = words[-1]['end']
aligned_scenes[-1]['end'] = round(last_word_end + 2.0, 2)
aligned_scenes[-1]['endFrame'] = int(round(aligned_scenes[-1]['end'] * 30))

print(f"Aligned {len(aligned_scenes)} scenes.")
for s in aligned_scenes:
    print(f"[{s['start']:5.2f}s - {s['end']:5.2f}s | F{s['startFrame']:4d}-F{s['endFrame']:4d}] {s['sentence'][:40]}...")

with open('public/project_assets/story_scenes.json', 'w') as f:
    json.dump(aligned_scenes, f, indent=2)
