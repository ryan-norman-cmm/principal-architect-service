import { describe, it, expect, beforeEach } from 'vitest';
import { StatusBuilder } from './status.builder';
import { StatusColor } from '../types';

describe('StatusBuilder', () => {
  let builder: StatusBuilder;

  beforeEach(() => {
    builder = new StatusBuilder();
  });

  describe('Basic Status Labels', () => {
    it('should create blue status label', () => {
      const result = builder
        .color(StatusColor.BLUE)
        .title('In Progress')
        .build();

      expect(result).toBe('{status:colour=blue|title=In Progress}');
    });

    it('should create green status label', () => {
      const result = builder
        .color(StatusColor.GREEN)
        .title('Approved')
        .build();

      expect(result).toBe('{status:colour=green|title=Approved}');
    });

    it('should create red status label', () => {
      const result = builder.color(StatusColor.RED).title('Blocked').build();

      expect(result).toBe('{status:colour=red|title=Blocked}');
    });

    it('should create yellow status label', () => {
      const result = builder
        .color(StatusColor.YELLOW)
        .title('Warning')
        .build();

      expect(result).toBe('{status:colour=yellow|title=Warning}');
    });

    it('should create purple status label', () => {
      const result = builder
        .color(StatusColor.PURPLE)
        .title('Custom')
        .build();

      expect(result).toBe('{status:colour=purple|title=Custom}');
    });

    it('should create grey status label', () => {
      const result = builder
        .color(StatusColor.GREY)
        .title('Inactive')
        .build();

      expect(result).toBe('{status:colour=grey|title=Inactive}');
    });
  });

  describe('Subtle Flag', () => {
    it('should create subtle status label', () => {
      const result = builder
        .color(StatusColor.BLUE)
        .title('Draft')
        .subtle(true)
        .build();

      expect(result).toBe('{status:colour=blue|title=Draft|subtle=true}');
    });

    it('should not include subtle flag when false', () => {
      const result = builder
        .color(StatusColor.GREEN)
        .title('Complete')
        .subtle(false)
        .build();

      expect(result).toBe('{status:colour=green|title=Complete}');
    });

    it('should not include subtle flag when not set', () => {
      const result = builder
        .color(StatusColor.RED)
        .title('Error')
        .build();

      expect(result).not.toContain('subtle');
    });
  });

  describe('Special Characters', () => {
    it('should escape special characters in title', () => {
      const result = builder
        .color(StatusColor.BLUE)
        .title('Status {with} special |chars|')
        .build();

      expect(result).toBe(
        '{status:colour=blue|title=Status \\{with\\} special \\|chars\\|}'
      );
    });

    it('should handle titles with quotes', () => {
      const result = builder
        .color(StatusColor.GREEN)
        .title('Status "quoted"')
        .build();

      expect(result).toContain('Status "quoted"');
    });
  });

  describe('Method Chaining', () => {
    it('should support fluent API', () => {
      const result = builder
        .color(StatusColor.BLUE)
        .title('Test')
        .subtle(true)
        .build();

      expect(result).toBeTruthy();
    });

    it('should return builder instance from each method', () => {
      expect(builder.color(StatusColor.BLUE)).toBe(builder);
      expect(builder.title('Test')).toBe(builder);
      expect(builder.subtle(true)).toBe(builder);
    });
  });

  describe('Common Use Cases', () => {
    it('should create status for ADR states', () => {
      const draft = new StatusBuilder()
        .color(StatusColor.YELLOW)
        .title('Draft')
        .build();
      const approved = new StatusBuilder()
        .color(StatusColor.GREEN)
        .title('Approved')
        .build();
      const superseded = new StatusBuilder()
        .color(StatusColor.GREY)
        .title('Superseded')
        .build();

      expect(draft).toBe('{status:colour=yellow|title=Draft}');
      expect(approved).toBe('{status:colour=green|title=Approved}');
      expect(superseded).toBe('{status:colour=grey|title=Superseded}');
    });

    it('should create status for implementation phases', () => {
      const planning = new StatusBuilder()
        .color(StatusColor.BLUE)
        .title('Planning')
        .build();
      const inProgress = new StatusBuilder()
        .color(StatusColor.BLUE)
        .title('In Progress')
        .build();
      const complete = new StatusBuilder()
        .color(StatusColor.GREEN)
        .title('Complete')
        .build();
      const blocked = new StatusBuilder()
        .color(StatusColor.RED)
        .title('Blocked')
        .build();

      expect(planning).toContain('Planning');
      expect(inProgress).toContain('In Progress');
      expect(complete).toContain('Complete');
      expect(blocked).toContain('Blocked');
    });
  });

  describe('Reset', () => {
    it('should clear status and allow reuse', () => {
      builder.color(StatusColor.BLUE).title('First');
      const first = builder.build();

      builder.reset();
      builder.color(StatusColor.GREEN).title('Second');
      const second = builder.build();

      expect(first).toBe('{status:colour=blue|title=First}');
      expect(second).toBe('{status:colour=green|title=Second}');
    });
  });
});
