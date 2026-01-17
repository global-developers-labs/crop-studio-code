/**
 * Crop Studio Code - Code Analyzer
 * Advanced code analysis and quality metrics
 */

class CodeAnalyzer {
    constructor() {
        this.metrics = {};
    }

    /**
     * Analyze code quality and complexity
     * @param {string} code - Code to analyze
     * @returns {Object} Analysis results
     */
    analyzeQuality(code) {
        return {
            lines: this.countLines(code),
            complexity: this.calculateComplexity(code),
            maintainability: this.calculateMaintainability(code),
            documentation: this.checkDocumentation(code),
            style: this.checkCodeStyle(code)
        };
    }

    /**
     * Count lines of code
     */
    countLines(code) {
        return code.split('\n').length;
    }

    /**
     * Calculate cyclomatic complexity
     */
    calculateComplexity(code) {
        let complexity = 1;
        const patterns = [/if\s*\(/g, /else\s*if\s*\(/g, /for\s*\(/g, /while\s*\(/g, /case\s+/g, /catch\s*\(/g];
        
        patterns.forEach(pattern => {
            const matches = code.match(pattern);
            if (matches) complexity += matches.length;
        });

        return complexity;
    }

    /**
     * Calculate maintainability index
     */
    calculateMaintainability(code) {
        const lines = this.countLines(code);
        const complexity = this.calculateComplexity(code);
        const comments = (code.match(/\/\/|\/\*|\*\//g) || []).length;
        
        let score = 100;
        score -= Math.min(lines / 10, 20);
        score -= Math.min(complexity * 2, 30);
        score += Math.min(comments / 5, 20);

        return Math.max(0, Math.min(100, score));
    }

    /**
     * Check documentation coverage
     */
    checkDocumentation(code) {
        const functions = (code.match(/function\s+\w+|const\s+\w+\s*=\s*\(|class\s+\w+/g) || []).length;
        const docs = (code.match(/\/\*\*[\s\S]*?\*\/|\/\/\s*@/g) || []).length;

        return {
            functions: functions,
            documented: docs,
            coverage: functions > 0 ? Math.round((docs / functions) * 100) : 0
        };
    }

    /**
     * Check code style consistency
     */
    checkCodeStyle(code) {
        const issues = [];

        // Check for trailing whitespace
        if (/\s+$/m.test(code)) {
            issues.push('Trailing whitespace detected');
        }

        // Check for inconsistent indentation
        const indents = code.match(/^[ \t]+/gm);
        if (indents) {
            const spacesCount = indents.filter(i => i.match(/^[ ]+$/)).length;
            const tabsCount = indents.filter(i => i.match(/^\t+$/)).length;
            
            if (spacesCount > 0 && tabsCount > 0) {
                issues.push('Mixed tabs and spaces');
            }
        }

        // Check for console statements
        if (/console\./g.test(code)) {
            const consoleCount = (code.match(/console\./g) || []).length;
            issues.push(`${consoleCount} console statement(s) found`);
        }

        // Check for debugger statements
        if (/debugger/g.test(code)) {
            issues.push('Debugger statement found');
        }

        return {
            issues: issues,
            score: Math.max(0, 100 - (issues.length * 10))
        };
    }

    /**
     * Detect security vulnerabilities
     */
    detectVulnerabilities(code) {
        const vulnerabilities = [];

        const patterns = [
            { regex: /eval\s*\(/, name: 'eval() usage', severity: 'critical' },
            { regex: /innerHTML\s*=/, name: 'innerHTML assignment', severity: 'high' },
            { regex: /exec\s*\(/, name: 'exec() usage', severity: 'critical' },
            { regex: /require\s*\(\s*['"].*['"].*\+/, name: 'Dynamic require', severity: 'high' },
            { regex: /process\.env\.\w+/g, name: 'Environment variable access', severity: 'medium' },
            { regex: /fs\.readFileSync\s*\(/, name: 'Synchronous file read', severity: 'low' }
        ];

        patterns.forEach(({ regex, name, severity }) => {
            if (regex.test(code)) {
                vulnerabilities.push({ name, severity });
            }
        });

        return vulnerabilities;
    }

    /**
     * Generate performance recommendations
     */
    generateRecommendations(code) {
        const recommendations = [];

        if (code.length > 5000) {
            recommendations.push('Code is quite large. Consider splitting into smaller modules.');
        }

        if (/for\s*\(.*\)\s*{[\s\S]*?for\s*\(/m.test(code)) {
            recommendations.push('Nested loops detected. Consider optimization.');
        }

        if (!/async|await|Promise/g.test(code) && /setTimeout|setInterval/g.test(code)) {
            recommendations.push('Consider using async/await instead of callbacks.');
        }

        if (!/try\s*{|catch\s*\(/g.test(code)) {
            recommendations.push('Add error handling with try-catch blocks.');
        }

        return recommendations;
    }

    /**
     * Generate comprehensive report
     */
    generateReport(code) {
        return {
            quality: this.analyzeQuality(code),
            vulnerabilities: this.detectVulnerabilities(code),
            recommendations: this.generateRecommendations(code),
            timestamp: new Date().toISOString()
        };
    }
}

module.exports = CodeAnalyzer;
