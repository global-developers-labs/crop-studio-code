#!/usr/bin/env node

/**
 * Crop Studio Code (CSC) - CLI Interface
 * Main entry point for the application
 * Unbound at Crop Studio Code
 */

const chalk = require('chalk');
const inquirer = require('inquirer');
const fs = require('fs-extra');
const path = require('path');
const CropAIEngine = require('../src/ai-engine');
const CodeAnalyzer = require('../src/code-analyzer');
const BuilderAgent = require('../src/builder-agent');

const VERSION = '1.0.0';

class CropStudioCLI {
    constructor() {
        this.ai = new CropAIEngine();
        this.analyzer = new CodeAnalyzer();
        this.currentFile = null;
        this.currentCode = '';
    }

    async start() {
        // Check for command line arguments
        const args = process.argv.slice(2);
        
        if (args.length > 0) {
            await this.handleCommand(args[0], args.slice(1));
            return;
        }

        console.clear();
        this.printBanner();
        
        while (true) {
            const { action } = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'action',
                    message: chalk.cyan('What would you like to do?'),
                    choices: [
                        { name: '🚀 Generate Code', value: 'generate' },
                        { name: '🔍 Analyze Code', value: 'analyze' },
                        { name: '📚 Explain Code', value: 'explain' },
                        { name: '✨ Refactor Code', value: 'refactor' },
                        { name: '📂 Open File', value: 'open' },
                        { name: '💾 Save File', value: 'save' },
                        { name: '💬 Chat with AI', value: 'chat' },
                        { name: '🔧 Builder with Agent', value: 'builder' },
                        { name: '⚙️ Settings', value: 'settings' },
                        { name: '❌ Exit', value: 'exit' }
                    ]
                }
            ]);

            switch (action) {
                case 'generate':
                    await this.generateCode();
                    break;
                case 'analyze':
                    await this.analyzeCode();
                    break;
                case 'explain':
                    await this.explainCode();
                    break;
                case 'refactor':
                    await this.refactorCode();
                    break;
                case 'open':
                    await this.openFile();
                    break;
                case 'save':
                    await this.saveFile();
                    break;
                case 'chat':
                    await this.chatWithAI();
                    break;
                case 'builder':
                    await this.runBuilderAgent();
                    break;
                case 'settings':
                    await this.showSettings();
                    break;
                case 'exit':
                    this.exit();
                    return;
            }
        }
    }

    async handleCommand(command, args) {
        switch (command) {
            case 'setup':
            case 'builder':
                const builder = new BuilderAgent();
                await builder.start();
                break;
            case 'generate':
                await this.generateCode();
                break;
            case 'analyze':
                await this.analyzeCode();
                break;
            case 'explain':
                await this.explainCode();
                break;
            case 'refactor':
                await this.refactorCode();
                break;
            case 'version':
            case '-v':
            case '--version':
                console.log(`Crop Studio Code v${VERSION}`);
                break;
            case 'help':
            case '-h':
            case '--help':
                this.printHelp();
                break;
            default:
                console.log(chalk.red(`Unknown command: ${command}`));
                this.printHelp();
        }
    }

    async generateCode() {
        const { prompt, language } = await inquirer.prompt([
            {
                type: 'input',
                name: 'prompt',
                message: chalk.green('Describe the code you want to generate:'),
                validate: (input) => input.length > 0 || 'Please enter a description'
            },
            {
                type: 'list',
                name: 'language',
                message: chalk.green('Select programming language:'),
                choices: ['javascript', 'python', 'java', 'typescript', 'go', 'rust', 'csharp', 'php']
            }
        ]);

        try {
            const code = await this.ai.generateCode(prompt, language);
            console.log(chalk.yellow('\n' + '='.repeat(60)));
            console.log(chalk.cyan('Generated Code:'));
            console.log(chalk.yellow('='.repeat(60)));
            console.log(code);
            console.log(chalk.yellow('='.repeat(60) + '\n'));

            this.currentCode = code;

            const { save } = await inquirer.prompt([
                {
                    type: 'confirm',
                    name: 'save',
                    message: 'Save this code to a file?',
                    default: true
                }
            ]);

            if (save) {
                await this.saveFile();
            }
        } catch (error) {
            console.error(chalk.red(`Error: ${error.message}`));
        }
    }

    async analyzeCode() {
        if (!this.currentCode) {
            console.log(chalk.yellow('No code loaded. Please open a file or generate code first.'));
            return;
        }

        try {
            const analysis = await this.ai.analyzeCode(this.currentCode);
            const report = this.analyzer.generateReport(this.currentCode);

            console.log(chalk.yellow('\n' + '='.repeat(60)));
            console.log(chalk.cyan('Code Analysis Report:'));
            console.log(chalk.yellow('='.repeat(60)));
            
            console.log(chalk.green(`✓ Safe: ${analysis.safe ? 'Yes' : 'No'}`));
            console.log(chalk.green(`Lines: ${report.quality.lines}`));
            console.log(chalk.green(`Complexity: ${report.quality.complexity}`));
            console.log(chalk.green(`Maintainability: ${report.quality.maintainability.toFixed(2)}/100`));
            
            if (analysis.issues.length > 0) {
                console.log(chalk.red('\nIssues Found:'));
                analysis.issues.forEach(issue => console.log(`  ${issue}`));
            }

            if (report.vulnerabilities.length > 0) {
                console.log(chalk.red('\nSecurity Vulnerabilities:'));
                report.vulnerabilities.forEach(vuln => 
                    console.log(`  ⚠️ ${vuln.name} (${vuln.severity})`)
                );
            }

            if (report.recommendations.length > 0) {
                console.log(chalk.blue('\nRecommendations:'));
                report.recommendations.forEach(rec => console.log(`  • ${rec}`));
            }

            console.log(chalk.yellow('='.repeat(60) + '\n'));
        } catch (error) {
            console.error(chalk.red(`Error: ${error.message}`));
        }
    }

    async explainCode() {
        if (!this.currentCode) {
            console.log(chalk.yellow('No code loaded. Please open a file or generate code first.'));
            return;
        }

        try {
            const explanation = await this.ai.explainCode(this.currentCode);
            console.log(chalk.yellow('\n' + '='.repeat(60)));
            console.log(chalk.cyan('Code Explanation:'));
            console.log(chalk.yellow('='.repeat(60)));
            console.log(explanation);
            console.log(chalk.yellow('='.repeat(60) + '\n'));
        } catch (error) {
            console.error(chalk.red(`Error: ${error.message}`));
        }
    }

    async refactorCode() {
        if (!this.currentCode) {
            console.log(chalk.yellow('No code loaded. Please open a file or generate code first.'));
            return;
        }

        try {
            const refactored = await this.ai.refactorCode(this.currentCode);
            console.log(chalk.yellow('\n' + '='.repeat(60)));
            console.log(chalk.cyan('Refactored Code:'));
            console.log(chalk.yellow('='.repeat(60)));
            console.log(refactored);
            console.log(chalk.yellow('='.repeat(60) + '\n'));

            const { use } = await inquirer.prompt([
                {
                    type: 'confirm',
                    name: 'use',
                    message: 'Use this refactored code?',
                    default: true
                }
            ]);

            if (use) {
                this.currentCode = refactored;
            }
        } catch (error) {
            console.error(chalk.red(`Error: ${error.message}`));
        }
    }

    async openFile() {
        const { filePath } = await inquirer.prompt([
            {
                type: 'input',
                name: 'filePath',
                message: chalk.green('Enter file path:'),
                validate: (input) => input.length > 0 || 'Please enter a file path'
            }
        ]);

        try {
            if (!fs.existsSync(filePath)) {
                throw new Error(`File not found: ${filePath}`);
            }

            this.currentCode = fs.readFileSync(filePath, 'utf-8');
            this.currentFile = filePath;
            console.log(chalk.green(`\n✓ File loaded: ${filePath}\n`));
        } catch (error) {
            console.error(chalk.red(`Error: ${error.message}`));
        }
    }

    async saveFile() {
        if (!this.currentCode) {
            console.log(chalk.yellow('No code to save.'));
            return;
        }

        let filePath = this.currentFile;

        if (!filePath) {
            const { newPath } = await inquirer.prompt([
                {
                    type: 'input',
                    name: 'newPath',
                    message: chalk.green('Enter file path to save:'),
                    validate: (input) => input.length > 0 || 'Please enter a file path'
                }
            ]);
            filePath = newPath;
        }

        try {
            fs.ensureDirSync(path.dirname(filePath));
            fs.writeFileSync(filePath, this.currentCode, 'utf-8');
            this.currentFile = filePath;
            console.log(chalk.green(`\n✓ File saved: ${filePath}\n`));
        } catch (error) {
            console.error(chalk.red(`Error: ${error.message}`));
        }
    }

    async chatWithAI() {
        console.log(chalk.cyan('\n💬 Chat with Crop AI (type "exit" to go back)\n'));

        while (true) {
            const { message } = await inquirer.prompt([
                {
                    type: 'input',
                    name: 'message',
                    message: chalk.cyan('You:'),
                    validate: (input) => input.length > 0 || 'Please enter a message'
                }
            ]);

            if (message.toLowerCase() === 'exit') {
                break;
            }

            console.log(chalk.green('\nCrop AI: ') + 'This is a simulated response. Connect to Crop AI API for real responses.\n');
        }
    }

    async runBuilderAgent() {
        const builder = new BuilderAgent();
        await builder.start();
    }

    async showSettings() {
        const { setting } = await inquirer.prompt([
            {
                type: 'list',
                name: 'setting',
                message: chalk.cyan('Settings:'),
                choices: [
                    { name: '🔑 API Key', value: 'api' },
                    { name: '🌐 Language', value: 'language' },
                    { name: '📊 Version', value: 'version' },
                    { name: '← Back', value: 'back' }
                ]
            }
        ]);

        switch (setting) {
            case 'api':
                console.log(chalk.yellow('\nAPI Key: ' + (process.env.CROP_AI_KEY ? '***' : 'Not set')));
                console.log(chalk.gray('Set CROP_AI_KEY environment variable to enable API features.\n'));
                break;
            case 'language':
                console.log(chalk.yellow('\nSupported Languages: Arabic, English\n'));
                break;
            case 'version':
                console.log(chalk.cyan(`\nCrop Studio Code v${VERSION}`));
                console.log(chalk.gray('Built by Alpha B Team'));
                console.log(chalk.gray('Unbound at Crop Studio Code\n'));
                break;
        }
    }

    printBanner() {
        console.log(chalk.green(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║          🌾 CROP STUDIO CODE (CSC) 🌾                   ║
║     AI-Powered Development Studio v${VERSION}              ║
║                                                           ║
║          Built by Alpha B Team                           ║
║          Unbound at Crop Studio Code                     ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
        `));
    }

    printHelp() {
        console.log(chalk.cyan(`
Crop Studio Code (CSC) - CLI Commands

Usage:
  csc [command] [options]

Commands:
  setup, builder    Start the Builder with Agent setup wizard
  generate          Generate code from description
  analyze           Analyze code for issues
  explain           Explain code functionality
  refactor          Refactor code for improvements
  version, -v       Show version information
  help, -h          Show this help message

Examples:
  csc                    # Start interactive mode
  csc setup              # Run setup wizard
  csc generate           # Generate code
  csc --version          # Show version

For more information, visit:
  https://github.com/global-developers-labs/crop-studio-code
        `));
    }

    exit() {
        console.log(chalk.green('\n👋 Thank you for using Crop Studio Code!\n'));
        process.exit(0);
    }
}

// Run the CLI
const cli = new CropStudioCLI();
cli.start().catch(error => {
    console.error(chalk.red('Fatal error:'), error);
    process.exit(1);
});
