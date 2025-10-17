# **App Name**: CryptMail

## Core Features:

- User Authentication: Secure user signup and login using email credentials. This feature is designed with the possibility of including multi-factor authentication using WebAuthn in future versions.
- Key Creation: Generates a unique secret key during user signup, stored securely for encryption purposes.
- Recipient Key Retrieval Tool: The LLM reasons whether to check that the intended email recipient has a registered encryption key to continue with a secure transmission; if the key isn't found, the user can send an unencrypted email or invite the recipient to signup to use this secure email tool.
- Encrypted Mail Sending: Allows users to send encrypted emails that require the secret key to be accessed. 
- Decryption Interface: Presents a clean interface that requests the secret key and allows users to decrypt received emails.
- Automated Mail Destruction: If decryption attempts fail after 3 tries, both the email and any attachments are automatically deleted.
- Attempt Notifications: Send attempt failed notifications to sender after each decryption failure.

## Style Guidelines:

- Primary color: Vibrant purple (#9D4EDD) to resonate with a Gen-Z audience, evoking creativity and modernity.
- Background color: Light grey (#E9ECEF), almost white, for a clean and unobtrusive modern background.
- Accent color: Electric blue (#57A7FF) used strategically for interactive elements and calls to action, creating a visually exciting contrast.
- Font pairing: 'Space Grotesk' (sans-serif) for headlines, complemented by 'Inter' (sans-serif) for body text, providing a modern, readable, and tech-forward feel. 
- Modern, single-page layout with intuitive navigation for ease of use.
- Custom, animated icons reflecting digital security.
- Fluid transitions and subtle animations throughout the app, enhancing the Gen-Z user experience.