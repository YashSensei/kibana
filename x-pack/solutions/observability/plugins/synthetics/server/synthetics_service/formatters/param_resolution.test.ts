/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import { ConfigKey } from '../../../common/constants/monitor_management';
import { resolveHttpAuthParams } from './formatting_utils';
import { replaceVarsWithParams } from './lightweight_param_formatter';
import variableParser from './variable_parser';

describe('replaceVarsWithParams numeric values', () => {
  it('resolves a numeric param instead of leaving the whole value unresolved', () => {
    const parsed = variableParser.parse('https://${labHost}/v${labVersion}/health');

    expect(
      replaceVarsWithParams(parsed, { labHost: 'before.example.invalid', labVersion: 2 })
    ).toEqual('https://before.example.invalid/v2/health');
  });

  it('falls back to the default when a numeric param is missing', () => {
    const parsed = variableParser.parse('${labVersion:1}');

    expect(replaceVarsWithParams(parsed, {})).toEqual('1');
  });
});

describe('resolveHttpAuthParams request headers', () => {
  it('resolves a quoted param per header value so JSON serialization stays valid', () => {
    const resolved = resolveHttpAuthParams(
      {
        [ConfigKey.REQUEST_HEADERS_CHECK]: {
          'X-Verify-Host': '${labHost}',
          'If-Match': '${labEtag}',
        },
      },
      { labHost: 'before.example.invalid', labEtag: '"v2"' }
    );

    expect(resolved[ConfigKey.REQUEST_HEADERS_CHECK]).toEqual({
      'X-Verify-Host': 'before.example.invalid',
      'If-Match': '"v2"',
    });
    expect(
      JSON.parse(JSON.stringify(resolved[ConfigKey.REQUEST_HEADERS_CHECK]))['If-Match']
    ).toEqual('"v2"');
  });

  it('leaves literal headers unchanged', () => {
    const resolved = resolveHttpAuthParams(
      { [ConfigKey.REQUEST_HEADERS_CHECK]: { 'Content-Type': 'application/json' } },
      { labHost: 'before.example.invalid' }
    );

    expect(resolved[ConfigKey.REQUEST_HEADERS_CHECK]).toEqual({
      'Content-Type': 'application/json',
    });
  });
});
