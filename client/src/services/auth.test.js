import { getUser } from './auth';

describe('getUser utility', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  test('returns user object if valid JSON exists in localStorage', () => {
    const mockUser = { id: 1, name: 'Test User', role: 'admin' };
    localStorage.setItem('user', JSON.stringify(mockUser));
    
    expect(getUser()).toEqual(mockUser);
  });

  test('returns null if localStorage key is missing', () => {
    expect(getUser()).toBeNull();
  });

  test('returns null if localStorage value is the string "undefined"', () => {
    localStorage.setItem('user', 'undefined');
    expect(getUser()).toBeNull();
  });

  test('returns null and logs error if JSON is malformed', () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    localStorage.setItem('user', '{ malformed json }');
    
    expect(getUser()).toBeNull();
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });
});
