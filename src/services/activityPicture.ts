import { captureRef } from 'react-native-view-shot';
import { Platform, type View } from 'react-native';

const jpegHeader = 'data:image/jpeg;base64,';
const pictureName = 'noechun-activity.jpg';
const pictureType = 'image/jpeg';

export function canShareActivityPictureOnWeb() {
  return typeof window !== 'undefined' && !!window.navigator.share &&
    !!window.navigator.canShare?.({ files: [new File([], pictureName, { type: pictureType })] });
}

export async function captureActivityPicture(view: View, { width, height }: { width: number; height: number }) {
  if (Platform.OS === 'web') {
    await document.fonts.ready;
    const node = view as unknown as HTMLElement;
    await Promise.all(Array.from(node.querySelectorAll('img'), img => img.decode().catch(() => undefined)));
  }
  const scale = Math.min(2, 1100 / width, 1600 / height);
  return captureRef(view, {
    format: 'jpg', quality: 0.85, result: 'base64',
    width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)),
  });
}

export async function shareActivityPicture(jpeg: string, title: string, message: string) {
  if (Platform.OS !== 'web') {
    const { default: nativeShare } = await import('react-native-share');
    await nativeShare.open({
      url: jpegHeader + jpeg, type: pictureType, filename: 'noechun-activity',
      title, message, useInternalStorage: true, failOnCancel: false,
    });
    return true;
  }
  const bytes = Uint8Array.from(atob(jpeg), character => character.charCodeAt(0));
  const file = new File([bytes], pictureName, { type: pictureType });
  if (window.navigator.share && window.navigator.canShare?.({ files: [file] })) {
    await window.navigator.share({ title, text: message, files: [file] });
    return true;
  }

  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return false;
}
