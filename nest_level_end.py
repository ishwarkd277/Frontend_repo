import re

def nest_level(filename):
    with open(filename, 'r') as f:
        lines = f.readlines()
    
    level = 0
    for i, line in enumerate(lines):
        opens = len(re.findall(r'<div(?!\/)', line))
        closes = len(re.findall(r'<\/div>', line))
        level += (opens - closes)
    
    print(f"Final level: {level}")

nest_level('src/pages/Resume.tsx')
