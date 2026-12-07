// Files of a task attachment panel loaded from the workspace.
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../view/AppContext.js';

// Files of the task as [listing, setListing, load]; a load that ends after the panel is gone or hidden (shown() false) is dropped.
export function useAttachmentListing(taskId, status, shown = () => true) {
  const app = useApp(), [listing, setListing] = useState({ status, files: [] }), mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const load = async () => {
    try {
      const files = await app.attachments.list(taskId);
      if (!mounted.current || !shown()) return;
      app.attachments.showCount(taskId, files.length);
      setListing({ status: 'ready', files });
    } catch (error) {
      if (!mounted.current || !shown()) return;
      console.error('Task attachments could not be loaded:', error);
      setListing({ status: 'error', files: [] });
      app.notifier.notify(error.message, true);
    }
  };
  return [listing, setListing, load];
}
