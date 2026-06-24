/** Extract a JPEG frame from a video file for AI analysis. */
export async function frameFromVideo(file, seekSeconds = 1) {
  const url = URL.createObjectURL(file);
  try {
    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;
    video.src = url;

    await new Promise((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error('Could not read this video file.'));
    });

    const target = Math.min(seekSeconds, Math.max(0, (video.duration || 1) / 2));
    video.currentTime = target;

    await new Promise((resolve, reject) => {
      video.onseeked = () => resolve();
      video.onerror = () => reject(new Error('Could not extract a frame from the video.'));
    });

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob((result) => (result ? resolve(result) : reject(new Error('Could not convert video frame.'))), 'image/jpeg', 0.92);
    });

    const base = file.name.replace(/\.[^.]+$/, '') || 'plant-video';
    return new File([blob], `${base}-frame.jpg`, { type: 'image/jpeg' });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function isVideoFile(file) {
  return file && file.type.startsWith('video/');
}
