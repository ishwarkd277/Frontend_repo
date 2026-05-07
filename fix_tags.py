import re

def check_balance(filename):
    with open(filename, 'r') as f:
        content = f.read()
    
    div_opens = len(re.findall(r'<div', content))
    div_closes = len(re.findall(r'</div>', content))
    brace_opens = content.count('{')
    brace_closes = content.count('}')
    motion_div_opens = content.count('<motion.div')
    motion_div_closes = content.count('</motion.div')
    
    print(f"div: {div_opens} / {div_closes}")
    print(f"braces: {brace_opens} / {brace_closes}")
    print(f"motion.div: {motion_div_opens} / {motion_div_closes}")

check_balance('src/pages/Resume.tsx')
