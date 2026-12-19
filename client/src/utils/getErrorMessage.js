export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data;
  const message = data?.message || (error?.message === 'Network Error'
    ? 'Unable to reach the server. Please check your connection and try again.'
    : fallback);

  const fieldErrors = {};
  if (Array.isArray(data?.errors)) {
    for (const item of data.errors) {
      if (item?.field && item?.message && !fieldErrors[item.field]) {
        fieldErrors[item.field] = item.message;
      }
    }
  }

  return { message, fieldErrors };
}
