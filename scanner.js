const patterns = {
  'SQL Injection': [
    {
      pattern: /(SELECT|INSERT|UPDATE|DELETE).*[\+\s]+.*[\+\s]/gi,
      severity: 'high',
      description: 'การต่อ string โดยตรงในคำสั่ง SQL อาจทำให้เกิด SQL Injection',
    },
    {
      pattern: /f["'].*SELECT.*\{.*\}/gi,
      severity: 'high',
      description: 'การใช้ f-string กับ SQL query อาจทำให้เกิด SQL Injection',
    },
  ],
  'Cross-Site Scripting (XSS)': [
    {
      pattern: /innerHTML\s*=.*\+|document\.write\(.*\+/gi,
      severity: 'high',
      description: 'การใส่ user input ใน innerHTML หรือ document.write โดยตรง',
    },
    {
      pattern: /render_template_string.*\{.*\}/gi,
      severity: 'high',
      description: 'การ render HTML โดยตรงจาก user input อาจทำให้เกิด XSS',
    },
  ],
  'Path Traversal': [
    {
      pattern: /fs\.readFile.*\+|path\.join.*req\./gi,
      severity: 'medium',
      description: 'การต่อ path โดยตรงอาจทำให้เกิด Path Traversal',
    },
    {
      pattern: /open\(.*\+/gi,
      severity: 'medium',
      description: 'การเปิดไฟล์ด้วย path ที่ต่อจาก user input',
    },
  ],
  'Code Injection': [
    {
      pattern: /eval\(/gi,
      severity: 'critical',
      description: 'การใช้ eval() อาจทำให้เกิด Code Injection',
    },
    {
      pattern: /Function\(.*\)|new Function/gi,
      severity: 'critical',
      description: 'การใช้ Function constructor อาจทำให้เกิด Code Injection',
    },
  ],
};

const safePatterns = [
  /parameterized|prepared/gi,
  /escape\(|sanitize\(/gi,
  /validator\.|joi\./gi,
  /bcrypt\.|crypto\./gi,
];

class VulnerabilityScanner {
  constructor() {
    this.patterns = patterns;
    this.safePatterns = safePatterns;
  }

  analyzeCode(code, confidenceThreshold = 0.8) {
    const lines = code.split('\n');
    const results = [];
    const stats = {
      vulnerable_count: 0,
      safe_count: 0,
      warning_count: 0,
      total_lines: lines.length,
    };

    lines.forEach((line, index) => {
      const lineNum = index + 1;
      const trimmedLine = line.trim();

      if (!trimmedLine || trimmedLine.startsWith('//') || trimmedLine.startsWith('#')) {
        return;
      }

      for (const [vulnType, patternList] of Object.entries(this.patterns)) {
        for (const patternInfo of patternList) {
          if (patternInfo.pattern.test(trimmedLine)) {
            const confidence = this.calculateConfidence(trimmedLine, patternInfo);
            if (confidence >= confidenceThreshold) {
              results.push({
                type: 'vulnerability',
                category: vulnType,
                severity: patternInfo.severity,
                line: lineNum,
                code: trimmedLine,
                description: patternInfo.description,
                confidence,
                suggestion: this.getSuggestion(vulnType),
              });
              stats.vulnerable_count++;
              break;
            }
          }
        }
      }

      const isSafe = this.safePatterns.some((pattern) => pattern.test(trimmedLine));
      if (isSafe) {
        results.push({
          type: 'safe',
          line: lineNum,
          code: trimmedLine,
          description: 'โค้ดนี้ใช้วิธีการที่ปลอดภัย',
          confidence: 0.85 + Math.random() * 0.15,
        });
        stats.safe_count++;
      }
    });

    return { results, stats };
  }

  calculateConfidence(line, patternInfo) {
    let baseConfidence = 0.7;
    switch (patternInfo.severity) {
      case 'critical':
        baseConfidence += 0.2;
        break;
      case 'high':
        baseConfidence += 0.15;
        break;
      case 'medium':
        baseConfidence += 0.1;
        break;
      default:
        break;
    }

    const dangerousFunctions = ['eval', 'Function', 'innerHTML', 'document.write', 'execute'];
    if (dangerousFunctions.some((func) => line.toLowerCase().includes(func))) {
      baseConfidence += 0.1;
    }

    return Math.min(baseConfidence, 1.0);
  }

  getSuggestion(vulnType) {
    const suggestions = {
      'SQL Injection': 'ใช้ Parameterized Queries หรือ ORM แทนการต่อ string',
      'Cross-Site Scripting (XSS)': 'ใช้ textContent แทน innerHTML หรือ sanitize input',
      'Path Traversal': 'validate และ sanitize file path ก่อนใช้งาน',
      'Code Injection': 'หลีกเลี่ยงการใช้ eval() และ Function() กับ user input',
    };
    return suggestions[vulnType] || 'ตรวจสอบและแก้ไขโค้ดให้ปลอดภัย';
  }
}

export const sampleCodes = {
  sql_injection: `// Vulnerable to SQL Injection
function getUserData(userId) {
    // ❌ Dangerous: Direct string concatenation
    const query = "SELECT * FROM users WHERE id = " + userId;
    return db.query(query);
}

function searchUsers(searchTerm) {
    // ❌ Dangerous: Template literals with user input
    const query = \`SELECT * FROM users WHERE name LIKE '%\${searchTerm}%'\`;
    return db.execute(query);
}`,
  xss: `// Vulnerable to Cross-Site Scripting (XSS)
function displayMessage(userMessage) {
    // ❌ Dangerous: Direct innerHTML assignment
    document.getElementById('output').innerHTML = userMessage;
}

function renderComment(comment) {
    // ❌ Dangerous: Document.write with user input
    document.write("<div class='comment'>" + comment + "</div>");
}`,
  path_traversal: `// Vulnerable to Path Traversal
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.get('/file', (req, res) => {
    const filePath = path.join(__dirname, req.query.file);
    fs.readFile(filePath, (err, data) => {
        if (err) return res.status(500).send('Error');
        res.send(data);
    });
});`,
  safe: `// Secure Code Examples
function secureGetUser(userId) {
    // ✅ Safe: Using parameterized queries
    const query = "SELECT * FROM users WHERE id = ?";
    return db.query(query, [userId]);
}

function secureDisplay(message) {
    // ✅ Safe: Using textContent instead of innerHTML
    document.getElementById('output').textContent = message;
}`,
};

export const scanner = new VulnerabilityScanner();
