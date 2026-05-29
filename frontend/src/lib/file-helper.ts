// Creates base64 encoded file of given file
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    // Create file reader to read given file
    const fileReader = new FileReader();

    // If file loaded, return file base64 string
    fileReader.onload = () => resolve(fileReader.result as string);
    // On error reject promise
    fileReader.onerror = reject;
    // Read file data as url
    fileReader.readAsDataURL(file);
  });
}
