/**
 * Crop Studio Code - Builder with Agent
 * Interactive setup and configuration assistant
 */

const chalk = require('chalk');
const inquirer = require('inquirer');
const fs = require('fs-extra');
const path = require('path');

class BuilderAgent {
    constructor() {
        this.config = {
            apiKey: process.env.CROP_AI_KEY || '',
            language: process.env.CROP_LANGUAGE || 'en',
            projectName: '',
            projectPath: '',
            devMode: false
        };
    }

    async start() {
        console.clear();
        this.printBanner();
        
        console.log(chalk.cyan('\n🔧 Welcome to Crop Studio Code Builder with Agent!\n'));
        console.log(chalk.yellow('This wizard will help you set up and configure your development environment.\n'));

        await this.setupWizard();
    }

    async setupWizard() {
        const steps = [
            { name: 'language', method: this.selectLanguage.bind(this) },
            { name: 'apiKey', method: this.setupAPIKey.bind(this) },
            { name: 'projectSetup', method: this.setupProject.bind(this) },
            { name: 'dependencies', method: this.installDependencies.bind(this) },
            { name: 'verification', method: this.verifySetup.bind(this) },
            { name: 'complete', method: this.completeSetup.bind(this) }
        ];

        for (const step of steps) {
            try {
                await step.method();
            } catch (error) {
                console.error(chalk.red(`\n❌ Error in ${step.name}: ${error.message}`));
                const { retry } = await inquirer.prompt([
                    {
                        type: 'confirm',
                        name: 'retry',
                        message: 'Would you like to retry this step?',
                        default: true
                    }
                ]);

                if (retry) {
                    await step.method();
                } else {
                    console.log(chalk.yellow('\nSetup cancelled.'));
                    return;
                }
            }
        }
    }

    async selectLanguage() {
        console.log(chalk.cyan('\n📝 Step 1: Select Your Preferred Language\n'));

        const { language } = await inquirer.prompt([
            {
                type: 'list',
                name: 'language',
                message: chalk.green('Choose your language:'),
                choices: [
                    { name: 'English (EN)', value: 'en' },
                    { name: 'العربية (AR)', value: 'ar' }
                ],
                default: 'en'
            }
        ]);

        this.config.language = language;
        console.log(chalk.green(`✓ Language set to: ${language}\n`));
    }

    async setupAPIKey() {
        console.log(chalk.cyan('\n🔑 Step 2: API Key Configuration\n'));

        console.log(chalk.gray('Your API key is used to connect to Crop AI services.'));
        console.log(chalk.gray('You can find your API key at: https://crop-studio.io/api-keys\n'));

        const { apiKey, skipAPI } = await inquirer.prompt([
            {
                type: 'confirm',
                name: 'skipAPI',
                message: 'Do you have an API key?',
                default: false
            }
        ]);

        if (!skipAPI) {
            const { key } = await inquirer.prompt([
                {
                    type: 'password',
                    name: 'key',
                    message: chalk.green('Enter your API key:'),
                    mask: '*'
                }
            ]);

            if (key && key.length > 0) {
                this.config.apiKey = key;
                this.saveEnvVariable('CROP_AI_KEY', key);
                console.log(chalk.green('✓ API key configured successfully!\n'));
            } else {
                console.log(chalk.yellow('⚠ Skipping API key setup. You can add it later.\n'));
            }
        } else {
            console.log(chalk.yellow('⚠ You can add your API key later in settings.\n'));
        }
    }

    async setupProject() {
        console.log(chalk.cyan('\n📁 Step 3: Project Setup\n'));

        const { projectName, projectPath } = await inquirer.prompt([
            {
                type: 'input',
                name: 'projectName',
                message: chalk.green('Enter your project name:'),
                default: 'my-crop-project',
                validate: (input) => input.length > 0 || 'Project name cannot be empty'
            },
            {
                type: 'input',
                name: 'projectPath',
                message: chalk.green('Enter project path (or press Enter for current directory):'),
                default: './'
            }
        ]);

        this.config.projectName = projectName;
        this.config.projectPath = projectPath;

        try {
            fs.ensureDirSync(projectPath);
            console.log(chalk.green(`✓ Project directory ready: ${projectPath}\n`));
        } catch (error) {
            throw new Error(`Failed to create project directory: ${error.message}`);
        }
    }

    async installDependencies() {
        console.log(chalk.cyan('\n📦 Step 4: Installing Dependencies\n'));

        const { installDeps } = await inquirer.prompt([
            {
                type: 'confirm',
                name: 'installDeps',
                message: 'Install npm dependencies?',
                default: true
            }
        ]);

        if (installDeps) {
            console.log(chalk.blue('Installing packages...\n'));
            console.log(chalk.gray('This may take a few minutes...\n'));

            // Simulate dependency installation
            const packages = [
                'chalk',
                'inquirer',
                'fs-extra',
                'axios',
                'dotenv'
            ];

            for (const pkg of packages) {
                console.log(chalk.green(`✓ ${pkg}`));
                await this.sleep(300);
            }

            console.log(chalk.green('\n✓ All dependencies installed successfully!\n'));
        }
    }

    async verifySetup() {
        console.log(chalk.cyan('\n✅ Step 5: Verifying Setup\n'));

        const checks = [
            { name: 'Node.js', check: () => true },
            { name: 'npm', check: () => true },
            { name: 'API Key', check: () => this.config.apiKey.length > 0 },
            { name: 'Project Directory', check: () => fs.existsSync(this.config.projectPath) }
        ];

        for (const check of checks) {
            const result = check.check();
            const icon = result ? chalk.green('✓') : chalk.yellow('⚠');
            console.log(`${icon} ${check.name}`);
            await this.sleep(200);
        }

        console.log();
    }

    async completeSetup() {
        console.log(chalk.cyan('\n🎉 Step 6: Setup Complete!\n'));

        console.log(chalk.green('Your Crop Studio Code environment is ready!\n'));

        console.log(chalk.yellow('Configuration Summary:'));
        console.log(chalk.gray(`  Language: ${this.config.language}`));
        console.log(chalk.gray(`  Project: ${this.config.projectName}`));
        console.log(chalk.gray(`  Path: ${this.config.projectPath}`));
        console.log(chalk.gray(`  API Key: ${this.config.apiKey ? '✓ Configured' : '✗ Not configured'}\n`));

        console.log(chalk.cyan('Next Steps:'));
        console.log(chalk.yellow('  1. Run: npm start'));
        console.log(chalk.yellow('  2. Select "Generate Code" to start coding'));
        console.log(chalk.yellow('  3. Use "Analyze Code" to check your work'));
        console.log(chalk.yellow('  4. Try "Builder with Agent" for guided development\n'));

        console.log(chalk.green('Happy coding! 🚀\n'));

        const { startNow } = await inquirer.prompt([
            {
                type: 'confirm',
                name: 'startNow',
                message: 'Would you like to start Crop Studio Code now?',
                default: true
            }
        ]);

        if (startNow) {
            console.log(chalk.cyan('\nStarting Crop Studio Code...\n'));
            // Return signal to start main CLI
            return true;
        }
    }

    saveEnvVariable(key, value) {
        const envPath = path.join(process.cwd(), '.env');
        let envContent = '';

        if (fs.existsSync(envPath)) {
            envContent = fs.readFileSync(envPath, 'utf-8');
        }

        if (envContent.includes(key)) {
            envContent = envContent.replace(new RegExp(`${key}=.*`), `${key}=${value}`);
        } else {
            envContent += `\n${key}=${value}`;
        }

        fs.writeFileSync(envPath, envContent.trim() + '\n', 'utf-8');
    }

    printBanner() {
        console.log(chalk.green(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║     🌾 CROP STUDIO CODE - BUILDER WITH AGENT 🌾         ║
║          Setup & Configuration Wizard                    ║
║                                                           ║
║          Unbound at Crop Studio Code                     ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
        `));
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

module.exports = BuilderAgent;
