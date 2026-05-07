import re

def nest_level(filename):
    with open(filename, 'r') as f:
        lines = f.readlines()
    
    level = 0
    for i, line in enumerate(lines):
        opens = len(re.findall(r'<div(?!\/)', line))
        closes = len(re.findall(r'<\/div>', line))
        level += (opens - closes)
        if i + 1 == 824:
            print(f"Level at 824: {level}")

nest_level('src/pages/Resume.tsx')
