'use strict';
const profileFromRow = p => ({ id: p.id, username: p.username || '', name: p.full_name || p.username || '', role: p.role, phone: p.phone || '', active: !!p.active });
