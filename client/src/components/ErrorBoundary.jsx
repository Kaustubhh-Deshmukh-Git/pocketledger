import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.assign('/');
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="container state-box" role="alert">
          <h1>Something went wrong</h1>
          <p>An unexpected error interrupted this page. Try returning to the dashboard.</p>
          <button type="button" className="btn btn-primary" onClick={this.handleReload}>
            Reload app
          </button>
        </main>
      );
    }

    return this.props.children;
  }
}
