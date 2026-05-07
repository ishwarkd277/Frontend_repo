import re

def nest_level(filename):
    with open(filename, 'r') as f:
        lines = f.readlines()
    
    level = 0
    for i, line in enumerate(lines):
        opens = len(re.findall(r'<div(?!\/)', line))
        closes = len(re.findall(r'<\/div>', line))
        
        diff = opens - closes
        level += diff
        if i + 1 >= 670 and i + 1 <= 690:
            print(f"Line {i + 1}: level {level} (diff {diff}) | {line.strip()}")

nest_level('src/pages/Resume.tsx')
