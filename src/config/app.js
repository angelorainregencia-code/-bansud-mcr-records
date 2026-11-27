'use strict';
const MAX_FILE = 5 * 1024 * 1024;          // scans: 5 MB (same limit as the Storage bucket)
const SCAN_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];

const PHONE = /^(09\d{9}|\+639\d{9})$/;
