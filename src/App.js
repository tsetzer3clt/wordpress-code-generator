import React, { useState } from 'react';
import { Code, Loader2, Copy, Check } from 'lucide-react';

export default function WordPressCodeGenerator() {
  const [prompt, setPrompt] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const elementTypes = [
    'Custom Post Type',
    'Shortcode',
    'Widget',
    'Custom Taxonomy',
    'Meta Box',
    'Admin Menu Page',
    'REST API Endpoint',
    'Custom Block (Gutenberg)',
    'Action Hook',
    'Filter Hook'
  ];

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setLoading(true);
    setGeneratedCode('');
    setCopied(false);

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [
            {
              role: 'user',
              content: `You are a WordPress development expert. Generate clean, production-ready PHP code for the following WordPress element. Include proper WordPress coding standards, security best practices (sanitization, escaping, nonces where needed), and helpful comments.

Request: ${prompt}

Provide ONLY the PHP code with no markdown formatting, no explanations before or after. Start directly with <?php if needed.`
            }
          ]
        })
      });

      const data = await response.json();
      const code = data.content
        .filter(block => block.type === 'text')
        .map(block => block.text)
        .join('\n');

      setGeneratedCode(code);
    } catch (error) {
      setGeneratedCode('Error generating code. Please try again.');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleQuickPrompt = (type) => {
    const prompts = {
      'Custom Post Type': 'Create a custom post type for "Portfolio Items" with featured images and custom fields support',
      'Shortcode': 'Create a shortcode that displays recent posts with thumbnails in a grid layout',
      'Widget': 'Create a widget that displays social media links with icons',
      'Custom Taxonomy': 'Create a custom taxonomy called "Project Type" for a custom post type',
      'Meta Box': 'Create a meta box for adding custom fields to posts (subtitle, author info)',
      'Admin Menu Page': 'Create a custom admin settings page with options to configure site features',
      'REST API Endpoint': 'Create a custom REST API endpoint to retrieve filtered posts',
      'Custom Block (Gutenberg)': 'Create a simple custom Gutenberg block for displaying a call-to-action',
      'Action Hook': 'Create an action hook that adds custom content after post content',
      'Filter Hook': 'Create a filter hook that modifies the excerpt length'
    };
    setPrompt(prompts[type] || '');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Code className="w-10 h-10 text-indigo-600" />
            <h1 className="text-4xl font-bold text-gray-800">WordPress Code Generator</h1>
          </div>
          <p className="text-gray-600 text-lg">AI-powered code generation for WordPress elements</p>
        </div>

        {/* Quick Element Buttons */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Quick Templates</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {elementTypes.map(type => (
              <button
                key={type}
                onClick={() => handleQuickPrompt(type)}
                className="px-3 py-2 text-sm bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors"
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Input Section */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Describe the WordPress element you need
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Example: Create a custom post type for team members with ACF support and archive page..."
            className="w-full h-32 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
          />
          <button
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="mt-4 w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating Code...
              </>
            ) : (
              <>
                <Code className="w-5 h-5" />
                Generate WordPress Code
              </>
            )}
          </button>
        </div>

        {/* Output Section */}
        {generatedCode && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-700">Generated Code</h2>
              <button
                onClick={handleCopy}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-600">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span className="text-sm">Copy Code</span>
                  </>
                )}
              </button>
            </div>
            <pre className="bg-gray-900 text-gray-100 p-6 rounded-lg overflow-x-auto text-sm">
              <code>{generatedCode}</code>
            </pre>
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>💡 Tip:</strong> Always test generated code in a development environment first. Add this code to your theme's functions.php file or a custom plugin.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
