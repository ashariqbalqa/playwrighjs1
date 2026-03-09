require('dotenv').config();
const { google } = require('googleapis');
const fs = require('fs').promises;
const path = require('path');
const { authenticate } = require('@google-cloud/local-auth');

class GmailHelper {
  constructor() {
    const profile = process.env.CUSTOMER_EMAIL;
    
    this.profile = profile;
    this.SCOPES = [
      'https://www.googleapis.com/auth/gmail.readonly',
      'https://www.googleapis.com/auth/gmail.modify',
      'https://www.googleapis.com/auth/gmail.labels',
      'https://mail.google.com/'
    ];
    this.AUTHORIZE_USER_TOKEN = path.join(__dirname, '../Tokens/GmailToken', `[${profile}]-StoredCredential.json`); 
    this.GMAIL_TOKEN = path.join(__dirname, '../Tokens/GmailToken/credentials.json');
    this.USER_ID = 'me';

    this.gmail = null;
    this.labelCache = new Map(); // Cache for label IDs
    this.requestCache = new Map(); // Cache for API responses
    this.CACHE_TTL = 60000; // 60 seconds cache TTL
    
    console.log(`✓ Profile: ${this.profile}`);
    console.log(`✓ AUTHORIZE_USER_TOKEN: ${this.AUTHORIZE_USER_TOKEN}`);
    console.log(`✓ GMAIL_TOKEN: ${this.GMAIL_TOKEN}`);
  }

  /**
   * Get valid credentials path (OAuth client credentials)
   */
  async getValidCredentialsPath() {
    const credentialsPath = this.GMAIL_TOKEN;
    try {
      await fs.access(credentialsPath);
      return credentialsPath;
    } catch {
      throw new Error('No valid credentials.json found in Tokens/GmailToken directory');
    }
  }

  /**
   * Load saved credentials if they exist
   */
  async loadSavedCredentialsIfExist() {
    try {
      const content = await fs.readFile(this.AUTHORIZE_USER_TOKEN);
      const credentials = JSON.parse(content);
      return google.auth.fromJSON(credentials);
    } catch (error) {
      // Check if file doesn't exist
      if (error.code === 'ENOENT') {
        console.error(`\n❌ Token file not found: ${this.AUTHORIZE_USER_TOKEN}`);
        console.error(`\n🔐 Generate token by running:`);
        console.error(`   node scripts/generate-gmail-token.js\n`);
        throw new Error(`Token file not found. Please generate token for profile: ${this.profile}`);
      }
      return null;
    }
  }

  /**
   * Save credentials to file
   */
  async saveCredentials(client) {
    const credentialsPath = await this.getValidCredentialsPath();
    const content = await fs.readFile(credentialsPath);
    const keys = JSON.parse(content);
    const key = keys.installed || keys.web;
    const payload = JSON.stringify({
      type: 'authorized_user',
      client_id: key.client_id,
      client_secret: key.client_secret,
      refresh_token: client.credentials.refresh_token,
    });
    await fs.writeFile(this.AUTHORIZE_USER_TOKEN, payload);
  }

  /**
   * Authorize and get Gmail service
   */
  async authorize() {
    try {
      let client = await this.loadSavedCredentialsIfExist();
      if (client) return client;
      
      const credentialsPath = await this.getValidCredentialsPath();
      client = await authenticate({
        scopes: this.SCOPES,
        keyfilePath: credentialsPath,
      });
      
      if (client.credentials) await this.saveCredentials(client);
      return client;
    } catch (error) {
      console.error('Error authorizing Gmail API:', error.message);
      throw error;
    }
  }

  /**
   * Initialize Gmail service
   */
  async getService() {
    if (this.gmail) return this.gmail;
    
    const auth = await this.authorize();
    this.gmail = google.gmail({ version: 'v1', auth });
    return this.gmail;
  }

  /**
   * Get cached or fetch data
   */
  async getCachedOrFetch(cacheKey, fetchFn, ttl = this.CACHE_TTL) {
    const cached = this.requestCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < ttl) {
      return cached.data;
    }
    
    const data = await fetchFn();
    this.requestCache.set(cacheKey, { data, timestamp: Date.now() });
    return data;
  }

  /**
   * List messages matching query with pagination support
   */
  async listMessagesMatchingQuery(query, maxResults = 100) {
    try {
      const cacheKey = `messages_${query}_${maxResults}`;
      return await this.getCachedOrFetch(cacheKey, async () => {
        const gmail = await this.getService();
        const res = await gmail.users.messages.list({
          userId: this.USER_ID,
          q: query,
          maxResults,
        });
        return res.data.messages || [];
      });
    } catch (error) {
      console.error('Error listing messages:', error.message);
      return [];
    }
  }

  /**
   * Get full message details with caching
   */
  async getMessage(messageId) {
    try {
      const cacheKey = `message_${messageId}`;
      return await this.getCachedOrFetch(cacheKey, async () => {
        const gmail = await this.getService();
        const res = await gmail.users.messages.get({
          userId: this.USER_ID,
          id: messageId,
          format: 'metadata', // Use metadata format for faster response
          metadataHeaders: ['Subject', 'From', 'Date'],
        });
        return res.data;
      });
    } catch (error) {
      console.error('Error getting message:', error.message);
      return null;
    }
  }

  /**
   * Get Gmail data with optimized extraction
   */
  async getGmailData(query) {
    try {
      console.log(`\n🔍 Searching Gmail for: "${query}"`);
      
      const messages = await this.listMessagesMatchingQuery(query, 1);
      
      if (!messages?.length) {
        console.log('❌ No emails found matching query');
        throw new Error('Email not found');
      }

      console.log(`✓ Found ${messages.length} message(s)`);
      return await this.extractEmailData(messages[0].id);
    } catch (error) {
      console.error('Error getting Gmail data:', error.message);
      throw error;
    }
  }

  /**
   * Extract email data efficiently
   */
  async extractEmailData(messageId) {
    const message = await this.getMessage(messageId);
    if (!message) throw new Error('Could not retrieve message details');

    const headers = message.payload?.headers || [];
    const headerMap = new Map(headers.map(h => [h.name, h.value]));
    
    const subject = headerMap.get('Subject') || '';
    const emailDate = headerMap.get('Date') || '';
    const from = headerMap.get('From') || '';
    const body = message.snippet || '';
    
    // Extract first link from body
    const link = this.extractFirstLink(body);

    console.log(`\n📧 Email Details:
   From: ${from}
   Subject: ${subject}
   Date: ${emailDate}${link ? `\n   Link: ${link}` : ''}`);

    return { subject, body, link, emailDate, from, messageId };
  }

  /**
   * Extract first link from text
   */
  extractFirstLink(text) {
    if (!text) return null;
    const urlRegex = /https?:\/\/[^\s]+/;
    const match = text.match(urlRegex);
    return match ? match[0] : null;
  }

  /**
   * Wait for email with improved polling
   */
  async waitForEmail(query, maxAttempts = 18, intervalSeconds = 10) {
    console.log(`\n⏳ Waiting for email matching: "${query}"
   Max wait time: ${maxAttempts * intervalSeconds} seconds`);
    
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const messages = await this.listMessagesMatchingQuery(query, 1);
      
      if (messages?.length) {
        console.log(`✓ Email found! (Attempt ${attempt}/${maxAttempts})`);
        return true;
      }
      
      console.log(`   Attempt ${attempt}/${maxAttempts}: No email yet... (waiting ${intervalSeconds}s)`);
      await this.sleep(intervalSeconds * 1000);
      
      // Clear cache for this query on each attempt
      this.requestCache.delete(`messages_${query}_1`);
    }
    
    console.log(`✗ Timeout: No email found after ${maxAttempts * intervalSeconds} seconds`);
    return false;
  }

  /**
   * Get or create label with caching
   */
  async getOrCreateLabel(labelName) {
    try {
      // Check cache
      if (this.labelCache.has(labelName)) {
        return this.labelCache.get(labelName);
      }

      const gmail = await this.getService();
      const response = await gmail.users.labels.list({
        userId: this.USER_ID,
      });

      const labels = response.data.labels || [];
      let label = labels.find(l => l.name === labelName);

      if (!label) {
        label = await this.createLabel(labelName);
      }

      // Cache the label
      this.labelCache.set(labelName, label);
      return label;
    } catch (error) {
      console.error('Error getting/creating label:', error.message);
      return null;
    }
  }

  /**
   * Create a new label
   */
  async createLabel(labelName) {
    try {
      const gmail = await this.getService();
      const response = await gmail.users.labels.create({
        userId: this.USER_ID,
        requestBody: {
          name: labelName,
          messageListVisibility: 'show',
          labelListVisibility: 'labelShow',
        },
      });
      
      console.log(`Label created: "${labelName}"`);
      return response.data;
    } catch (error) {
      console.error('Error creating label:', error.message);
      throw error;
    }
  }

  /**
   * Delete a label
   */
  async deleteLabel(labelName) {
    try {
      const gmail = await this.getService();
      const label = await this.getOrCreateLabel(labelName);
      
      if (!label) {
        console.log(`Label not found: "${labelName}"`);
        return false;
      }
      
      await gmail.users.labels.delete({
        userId: this.USER_ID,
        id: label.id,
      });
      
      // Clear from cache
      this.labelCache.delete(labelName);
      console.log(`Label Deleted: ${labelName}`);
      return true;
    } catch (error) {
      console.error('Error deleting label:', error.message);
      return false;
    }
  }

  /**
   * Move emails with batch processing
   */
  async moveEmails(sourceFolder, destinationFolder, query = null, batchSize = 100) {
    try {
      const gmail = await this.getService();
      const destLabel = await this.getOrCreateLabel(destinationFolder);
      
      if (!destLabel) {
        throw new Error(`Failed to get/create folder: ${destinationFolder}`);
      }

      const searchQuery = query || `in:${sourceFolder}`;
      let pageToken = null;
      let movedCount = 0;
      let totalFound = 0;

      do {
        const response = await gmail.users.messages.list({
          userId: this.USER_ID,
          q: searchQuery,
          maxResults: batchSize,
          pageToken,
        });

        const messages = response.data.messages || [];
        totalFound += messages.length;

        // Batch modify messages
        for (const message of messages) {
          try {
            await gmail.users.messages.modify({
              userId: this.USER_ID,
              id: message.id,
              requestBody: {
                addLabelIds: [destLabel.id],
                removeLabelIds: sourceFolder === 'inbox' ? ['INBOX'] : [sourceFolder],
              },
            });
            movedCount++;
            console.log(`Moved ${message.id} from ${sourceFolder} to ${destinationFolder}`);
          } catch (error) {
            if (error.message.includes('insufficient authentication scopes')) {
              console.error(`\n❌ Insufficient Gmail API scopes for profile: ${this.profile}`);
              console.error(`🔐 Required scopes: gmail.modify, gmail.labels`);
              console.error(`⚠️  Your token was created with limited permissions.`);
              console.error(`\n🔄 Regenerate token with full scopes:`);
              console.error(`   1. Delete: ${this.AUTHORIZE_USER_TOKEN}`);
              console.error(`   2. Run: node scripts/generate-gmail-token.js`);
              console.error(`   3. Ensure you grant ALL requested permissions\n`);
              throw error; // Stop processing on auth error
            }
            console.error(`Error moving message ${message.id}:`, error.message);
          }
        }

        pageToken = response.data.nextPageToken;
      } while (pageToken);

      return {
        success: true,
        movedCount,
        totalFound,
        message: `Moved ${movedCount} emails to ${destinationFolder}`,
      };
    } catch (error) {
      console.error('Error moving emails:', error.message);
      return { success: false, movedCount: 0, message: error.message };
    }
  }

  // Convenience methods using moveEmails
  async moveAllEmailsToSpecificFolderFromInbox(destinationFolderName) {
    return this.moveEmails('inbox', destinationFolderName);
  }

  async moveSelectedEmailsToSpecificFolderFromInbox(destinationFolderName, query) {
    return this.moveEmails('inbox', destinationFolderName, query);
  }

  async moveSelectedEmailsToSpecificFolderFromSpecific(sourceFolderName, destinationFolderName, query) {
    return this.moveEmails(sourceFolderName, destinationFolderName, query);
  }

  /**
   * Delete emails with batch processing
   */
  async deleteEmails(query = null, batchSize = 100) {
    try {
      const gmail = await this.getService();
      let pageToken = null;
      let deletedCount = 0;

      do {
        const response = await gmail.users.messages.list({
          userId: this.USER_ID,
          q: query,
          maxResults: batchSize,
          pageToken,
        });

        const messages = response.data.messages || [];
        
        for (const message of messages) {
          try {
            await gmail.users.messages.delete({
              userId: this.USER_ID,
              id: message.id,
            });
            deletedCount++;
            console.log(`Deleted email: ${message.id}`);
          } catch (error) {
            console.error(`Error deleting message ${message.id}:`, error.message);
          }
        }

        pageToken = response.data.nextPageToken;
      } while (pageToken);

      return {
        success: true,
        deletedCount,
        message: `Deleted ${deletedCount} emails`,
      };
    } catch (error) {
      console.error('Error deleting emails:', error.message);
      return { success: false, deletedCount: 0, message: error.message };
    }
  }

  // Convenience deletion methods
  async deleteEmailsByDate(dateString) {
    return this.deleteEmails(`after:${dateString}`);
  }

  async deleteEmailsFromFolderByDate(folderName, dateString) {
    return this.deleteEmails(`in:${folderName} after:${dateString}`);
  }

  async deleteEmailsFromFolder(folderName) {
    return this.deleteEmails(`in:${folderName}`);
  }

  async deleteAllEmails() {
    return this.deleteEmails('in:anywhere');
  }

  async deleteEmailByIndex(index) {
    try {
      const gmail = await this.getService();
      const response = await gmail.users.messages.list({
        userId: this.USER_ID,
        maxResults: index + 1, // Only get up to the index we need
      });
      
      const messages = response.data.messages || [];
      if (index >= messages.length) {
        console.log('Invalid index');
        return false;
      }

      await gmail.users.messages.delete({
        userId: this.USER_ID,
        id: messages[index].id,
      });
      
      console.log(`Deleted email with ID: ${messages[index].id}`);
      return true;
    } catch (error) {
      console.error('Error deleting email by index:', error.message);
      return false;
    }
  }

  /**
   * Get accurate email count using labels API
   */
  async getLabelCount(labelId) {
    try {
      const gmail = await this.getService();
      const response = await gmail.users.labels.get({
        userId: this.USER_ID,
        id: labelId,
      });
      return {
        total: response.data.messagesTotal || 0,
        unread: response.data.messagesUnread || 0,
        threads: response.data.threadsTotal || 0,
      };
    } catch (error) {
      console.error(`Error getting label count for ${labelId}:`, error.message);
      return { total: 0, unread: 0, threads: 0 };
    }
  }

  /**
   * Get email count with query (for custom searches)
   */
  async getEmailCount(query = 'in:all') {
    try {
      const cacheKey = `count_${query}`;
      return await this.getCachedOrFetch(cacheKey, async () => {
        const gmail = await this.getService();
        let allMessages = [];
        let pageToken = null;
        
        // Paginate through all results for accurate count
        do {
          const response = await gmail.users.messages.list({
            userId: this.USER_ID,
            q: query,
            maxResults: 500,
            pageToken,
          });
          
          if (response.data.messages) {
            allMessages = allMessages.concat(response.data.messages);
          }
          
          pageToken = response.data.nextPageToken;
        } while (pageToken);
        
        return allMessages.length;
      }, 30000); // 30 second cache for counts
    } catch (error) {
      console.error('Error getting email count:', error.message);
      return 0;
    }
  }

  // Convenience count methods using labels API for accuracy
  async getAllEmailCount() {
    const counts = await this.getLabelCount('INBOX');
    // Get all mail count from INBOX label (most accurate)
    return counts.total;
  }

  async getInboxEmailCount() {
    const counts = await this.getLabelCount('INBOX');
    return counts.total;
  }

  async getUnreadEmailCount() {
    const counts = await this.getLabelCount('INBOX');
    return counts.unread;
  }

  async getStarredEmailCount() {
    const counts = await this.getLabelCount('STARRED');
    return counts.total;
  }

  async getEmailCountSpecificFolder(folderName) {
    return this.getEmailCount(`in:${folderName}`);
  }

  /**
   * Return no data object (static for memory efficiency)
   */
  returnNoData() {
    return {
      subject: 'no data found',
      body: 'no data found',
      htmlbody: 'no data found',
      AttachedFileName: 'no data found',
      AttachmentExists: 'no data found',
      EmailDate: 'no data found',
      link1: 'no data found',
      link2: 'no data found',
      link3: 'no data found',
      link4: 'no data found',
      link5: 'no data found',
    };
  }

  /**
   * Clear caches
   */
  clearCaches() {
    this.labelCache.clear();
    this.requestCache.clear();
    console.log('Caches cleared');
  }

  /**
   * Get full message with HTML body
   */
  async getMessageWithFullBody(messageId) {
    try {
      const cacheKey = `message_full_${messageId}`;
      return await this.getCachedOrFetch(cacheKey, async () => {
        const gmail = await this.getService();
        const res = await gmail.users.messages.get({
          userId: this.USER_ID,
          id: messageId,
          format: 'full', // Get full message including body
        });
        return res.data;
      });
    } catch (error) {
      console.error('Error getting full message:', error.message);
      return null;
    }
  }

  /**
   * Extract HTML body from message parts
   */
  extractHtmlBody(payload) {
    if (!payload) return '';

    // Check if body data exists directly
    if (payload.body?.data) {
      return Buffer.from(payload.body.data, 'base64').toString('utf-8');
    }

    // Check parts for HTML content
    if (payload.parts) {
      for (const part of payload.parts) {
        if (part.mimeType === 'text/html' && part.body?.data) {
          return Buffer.from(part.body.data, 'base64').toString('utf-8');
        }
        // Recursively check nested parts (multipart messages)
        if (part.parts) {
          const nestedHtml = this.extractHtmlBody(part);
          if (nestedHtml) return nestedHtml;
        }
      }
    }

    return '';
  }

  /**
   * Extract all links from HTML body
   */
  extractLinksFromHtml(html) {
    if (!html) return [];
    
    const links = [];
    // Match href attributes in anchor tags
    const hrefRegex = /href=["']([^"']+)["']/gi;
    let match;
    
    while ((match = hrefRegex.exec(html)) !== null) {
      const url = match[1];
      // Only include http/https links
      if (url.startsWith('http://') || url.startsWith('https://')) {
        links.push(url);
      }
    }
    
    return links;
  }

  /**
   * Get Gmail data with full HTML body and all links
   */
  async getGmailDataWithFullBody(query) {
    try {
      console.log(`\n🔍 Searching Gmail for: "${query}"`);
      
      const messages = await this.listMessagesMatchingQuery(query, 1);
      
      if (!messages?.length) {
        console.log('❌ No emails found matching query');
        throw new Error('Email not found');
      }

      console.log(`✓ Found ${messages.length} message(s)`);
      
      const messageId = messages[0].id;
      const message = await this.getMessageWithFullBody(messageId);
      
      if (!message) throw new Error('Could not retrieve message details');

      const headers = message.payload?.headers || [];
      const headerMap = new Map(headers.map(h => [h.name, h.value]));
      
      const subject = headerMap.get('Subject') || '';
      const emailDate = headerMap.get('Date') || '';
      const from = headerMap.get('From') || '';
      const snippet = message.snippet || '';
      
      // Extract HTML body
      const htmlBody = this.extractHtmlBody(message.payload);
      
      // Extract all links from HTML
      const links = this.extractLinksFromHtml(htmlBody);
      const link = links.length > 0 ? links[0] : null; // First link for backward compatibility

      console.log(`\n📧 Email Details:
   From: ${from}
   Subject: ${subject}
   Date: ${emailDate}`);
      
      if (links.length > 0) {
        console.log(`   Links found: ${links.length}`);
        links.forEach((url, index) => {
          console.log(`   Link ${index + 1}: ${url}`);
        });
      }

      return { 
        subject, 
        body: snippet, 
        htmlBody, 
        link, 
        links, 
        emailDate, 
        from, 
        messageId 
      };
    } catch (error) {
      console.error('Error getting Gmail data with full body:', error.message);
      throw error;
    }
  }

  /**
   * Sleep utility
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = { GmailHelper };