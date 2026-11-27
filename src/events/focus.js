'use strict';
/* When the person comes back to this tab, refresh the queues so changes from the other office show up. */
document.addEventListener('visibilitychange', guard('focus listener', () => {
  if (document.visibilityState === 'visible') return refreshData(true);
}));
