/**
 * CONFIGURATION
 * This file contains environment-specific variables.
 * In a production environment, these could be injected during build time.
 */

const CONFIG = {
    EMAILJS: {
        PUBLIC_KEY: 'wYtjS4tW7DE0Qo6IN',
        SERVICE_ID: 'default_service',
        TEMPLATE_ID: 'template_orawalx'
    },
    CONTACT: {
        EMAIL: 'patelpriyam799@gmail.com',
        LOCATION: 'Surat, Gujarat'
    },
    SOCIAL: {
        LINKEDIN: 'https://www.linkedin.com/in/priyam-mansuriya/',
        GITHUB: 'https://github.com/priyam-3108'
    }
};

// Freeze the config to prevent modifications
Object.freeze(CONFIG);
