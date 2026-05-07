import re

def find_mismatch(filename):
    with open(filename, 'r') as f:
        lines = f.readlines()
    
    stack = []
    for i, line in enumerate(lines):
        # Match <div (but not </div)
        opens = re.findall(r'<div(?!\/)', line)
        closes = re.findall(r'<\/div>', line)
        
        for _ in opens:
            stack.append(i + 1)
        for _ in closes:
            if stack:
                stack.pop()
            else:
                print(f"Extra closing div at line {i + 1}")
    
    if stack:
        print(f"Unclosed divs starting at lines: {stack}")

find_mismatch('src/pages/Resume.tsx')
