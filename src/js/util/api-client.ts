type Props = {
  token?: string | null | undefined;
  data?: string;
  method?: string;
};
export const apiClient = async (
  endpoint: string,
  { token, data, method, ...customConfig }: Props = {}
) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const config: RequestInit = {
    method: method || (data ? 'POST' : 'GET'),
    body: data ? (typeof data === 'string' ? data : JSON.stringify(data)) : undefined,
    headers,
    ...customConfig,
  };

  return window.fetch(endpoint, config).then(async (response) => {
    if (response.status === 401) {
      return Promise.reject({ message: 'Please re-authenticate.' });
    }
    const data = await response.json();
    if (response.ok) {
      return data;
    } else {
      return Promise.reject(data);
    }
  }).catch(err => {
    console.log(err,"ERROR OBJECT..")
    console.log(err.message,"ERR.message")
  });
};
