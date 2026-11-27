'use strict';
const can = (...roles) => S.user && roles.includes(S.user.role);
